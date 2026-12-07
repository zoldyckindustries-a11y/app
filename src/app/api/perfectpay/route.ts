import { NextResponse } from "next/server";
import {
  criarLinkAcesso,
  registrarPostback,
  registrarVenda,
  resolverTelefone,
  retratoPorLid,
  revogarVenda,
} from "@/lib/conta";
import { assinaturaEstrita, conferirAssinatura } from "@/lib/assinatura";
import { bancoConfigurado, prisma } from "@/lib/db";
import { Prisma } from "@/generated/prisma/client";
import { ipDaRequisicao } from "@/lib/sessao";
import { enviarAcesso } from "@/lib/email";
import {
  APROVADO,
  PERDEU_ACESSO,
  identificarOferta,
  lidDoPayload,
  telefoneDoComprador,
  type PayloadPerfectPay,
} from "@/lib/perfectpay";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Postback da PerfectPay. É aqui que a conta nasce.
 *
 * Registrar em: Ferramentas > Webhook - Vendas, formato "PerfectPay", com a
 * URL abaixo e os eventos de aprovação, cancelamento, estorno e chargeback.
 *
 *   https://app.zaplens.online/api/perfectpay?k=<PERFECTPAY_CHAVE_URL>
 *
 * Sobre a autenticação: a própria doc diz que o `token` do payload é um
 * identificador estático e NÃO autentica o envio. Existe um
 * `X-Webhook-Signature` para isso, mas a doc pública não traz o algoritmo —
 * então a defesa principal aqui é a chave na URL, que é um segredo que só a
 * PerfectPay e nós conhecemos, e o token confere como segunda camada. Quando
 * o algoritmo da assinatura for confirmado, ele entra como terceira.
 */
async function processar(req: Request): Promise<Response> {
  const url = new URL(req.url);

  // 1. Portão. Um postback que aceita qualquer POST é um criador de contas
  //    pagas para a internet, então pelo menos um dos dois segredos precisa
  //    estar configurado — e os dois são exigidos quando existem.
  //
  //    A chave na URL é a defesa preferida. O Public token serve de reserva
  //    porque é único da conta (o painel diz isso), mas a própria doc avisa
  //    que ele é um identificador estático e não autentica o envio: quem
  //    souber o token consegue forjar um postback. Por isso a chave na URL
  //    existe, e é ela que deve estar no ar.
  const chave = process.env.PERFECTPAY_CHAVE_URL ?? "";
  const esperado = process.env.PERFECTPAY_TOKEN ?? "";

  if (!chave && !esperado) {
    console.error(
      "[perfectpay] configure PERFECTPAY_CHAVE_URL (preferido) ou PERFECTPAY_TOKEN"
    );
    return NextResponse.json({ erro: "indisponível" }, { status: 503 });
  }
  if (chave && url.searchParams.get("k") !== chave) {
    console.warn("[perfectpay] chave de URL inválida");
    return NextResponse.json({ erro: "não autorizado" }, { status: 401 });
  }

  if (!bancoConfigurado()) {
    // 503 sem corpo útil: a PerfectPay reentrega, e é isso que queremos.
    return NextResponse.json({ erro: "sem banco" }, { status: 503 });
  }

  // O corpo é lido como TEXTO: a assinatura é calculada sobre os bytes que
  // chegaram, e reserializar o JSON mudaria espaços e ordem das chaves.
  let cru: string;
  let p: PayloadPerfectPay;
  try {
    cru = await req.text();
    p = JSON.parse(cru) as PayloadPerfectPay;
  } catch {
    return NextResponse.json({ erro: "payload inválido" }, { status: 400 });
  }

  // 2. Assinatura (terceira camada). A doc da PerfectPay manda conferir o
  //    X-Webhook-Signature contra o Signing secret, mas não publica o
  //    algoritmo — então em modo normal a divergência é só registrada, e a
  //    variante que bater fica gravada na venda. Depois que a primeira
  //    entrega real revelar qual é, PERFECTPAY_ASSINATURA_ESTRITA=1 passa a
  //    exigir. Rejeitar por palpite derrubaria todas as vendas de uma vez.
  const segredo = process.env.PERFECTPAY_SIGNING_SECRET ?? "";
  const header =
    req.headers.get("x-webhook-signature") ??
    req.headers.get("webhook-signature") ??
    req.headers.get("svix-signature") ??
    "";

  let assinatura: string | null = null;
  if (segredo && header) {
    assinatura = conferirAssinatura(cru, header, segredo, {
      id: req.headers.get("webhook-id") ?? req.headers.get("svix-id") ?? undefined,
      timestamp:
        req.headers.get("webhook-timestamp") ??
        req.headers.get("svix-timestamp") ??
        undefined,
    });
    if (assinatura) {
      console.log(`[perfectpay] assinatura confere (variante ${assinatura})`);
    } else {
      console.warn(
        "[perfectpay] assinatura NÃO bateu em nenhuma variante conhecida" +
          (assinaturaEstrita() ? " — recusando (modo estrito)" : " — seguindo")
      );
      if (assinaturaEstrita()) {
        return NextResponse.json({ erro: "assinatura inválida" }, { status: 401 });
      }
    }
  } else if (assinaturaEstrita()) {
    console.error("[perfectpay] modo estrito sem segredo ou sem header");
    return NextResponse.json({ erro: "assinatura ausente" }, { status: 401 });
  }

  if (esperado && (p.token ?? "") !== esperado) {
    console.warn("[perfectpay] token do payload não confere");
    return NextResponse.json({ erro: "não autorizado" }, { status: 401 });
  }

  const code = (p.code ?? "").trim();
  const status = Number(p.sale_status_enum);
  if (!code || !Number.isFinite(status)) {
    return NextResponse.json({ erro: "venda sem code ou status" }, { status: 400 });
  }

  const email = (p.customer?.email ?? "").trim().toLowerCase();
  const oferta = identificarOferta(p);
  const produtoCode = (p.product?.code ?? p.plan?.code ?? "").trim().toUpperCase();

  try {
    // De quem é a venda. Sem telefone no checkout, a conta é achada pelo
    // e-mail (o login é por e-mail) ou ganha o identificador provisório.
    const { telefone, provisorio } = await resolverTelefone(telefoneDoComprador(p), email);

    // Idempotência. A doc manda tolerar entregas repetidas e avisa para não
    // deduplicar só por `code` — a chave é (code, status).
    const novo = await registrarPostback({
      code,
      status,
      telefone,
      email,
      produtoCode,
      assinatura,
      payload: p,
    });
    if (!novo) {
      return NextResponse.json({ ok: true, repetido: true });
    }

    if (!telefone) {
      // Nem telefone nem e-mail: fica em plataforma_vendas para o suporte.
      console.error("[perfectpay] venda sem telefone nem e-mail:", code);
      return NextResponse.json({ ok: true, aviso: "sem contato" });
    }

    // Estorno, cancelamento, chargeback: tira o acesso daquela oferta. Para
    // os adicionais basta o registro acima — o painel descarta a venda
    // aprovada que tem estorno com o mesmo code.
    if (PERDEU_ACESSO.has(status)) {
      if (oferta === "principal" || oferta === "upsell1" || oferta === "upsell2") {
        await revogarVenda(telefone, oferta);
      }
      return NextResponse.json({ ok: true, revogado: oferta });
    }

    if (status !== APROVADO) {
      // Pendente, em processamento, rejeitado, expirado: nada a fazer.
      return NextResponse.json({ ok: true, ignorado: status });
    }

    if (oferta === "desconhecida") {
      console.error(`[perfectpay] produto não mapeado (code=${produtoCode})`);
      return NextResponse.json({ ok: true, aviso: "produto não mapeado" });
    }

    if (oferta !== "principal") {
      // Adicional comprado. Liga a flag (Tinder/Backup) se a conta existe; o
      // registro em plataforma_vendas já faz o painel tratar como comprado.
      // Se a conta ainda não existe, a venda fica guardada com o mesmo
      // telefone e aparece quando a compra principal chegar.
      if (oferta === "upsell1" || oferta === "upsell2") {
        await prisma().conta.updateMany({
          where: { telefone },
          data: { [oferta]: true },
        });
      }
      return NextResponse.json({ ok: true, oferta, produto: produtoCode });
    }

    // O retrato do alvo, quando o lid voltou. Best-effort: a conta não pode
    // deixar de ser criada porque o Redis do funil não respondeu.
    const lid = lidDoPayload(p);
    const retrato = lid ? await retratoPorLid(lid) : null;

    const resultado = await registrarVenda({
      telefone,
      telefoneProvisorio: provisorio,
      email,
      comprador: p.customer?.full_name ?? "",
      alvoNome: retrato?.nome,
      alvoTelefone: retrato?.telefone,
      cidade: retrato?.cidade,
      estado: retrato?.estado,
      lid: lid || undefined,
      vendaCode: code,
      principal: true,
    });

    if (!resultado) {
      console.error("[perfectpay] não consegui gravar a conta:", code);
      return NextResponse.json({ erro: "falha ao gravar" }, { status: 500 });
    }

    // Entrega: só quando a conta nasce.
    if (resultado.nova && resultado.conta.pago && email) {
      try {
        const token = await criarLinkAcesso(resultado.conta.telefone);
        await enviarAcesso({
          email,
          nome: resultado.conta.comprador,
          codigo: resultado.conta.codigo,
          token,
          origem: url.origin,
        });
      } catch (erro) {
        // O e-mail falhar não pode devolver erro: a PerfectPay reentregaria.
        console.error("[perfectpay] e-mail de acesso falhou:", erro);
      }
    }

    return NextResponse.json({ ok: true, oferta, nova: resultado.nova });
  } catch (erro) {
    console.error("[perfectpay] falha:", erro);
    // 500 faz a PerfectPay reentregar, que é o comportamento desejado.
    return NextResponse.json({ erro: "falha interna" }, { status: 500 });
  }
}

/**
 * Entrada do webhook: processa e grava a chamada em plataforma_webhook_logs
 * (aceita ou recusada), que é o que o /admin/webhooks mostra. O log nunca
 * derruba a resposta: se gravar falhar, a PerfectPay recebe o mesmo status.
 */
export async function POST(req: Request) {
  const inicio = Date.now();
  const corpo = await req.clone().text().catch(() => "");
  const resposta = await processar(req);

  try {
    if (bancoConfigurado()) {
      let payload: Record<string, unknown> | null = null;
      try {
        const j = JSON.parse(corpo);
        if (j && typeof j === "object" && !Array.isArray(j)) payload = j;
      } catch {}
      const autorizado = resposta.status !== 401 && resposta.status !== 503;
      const p = (payload ?? {}) as PayloadPerfectPay;
      const status = Number(p.sale_status_enum);
      await prisma().webhookLog.create({
        data: {
          ip: ipDaRequisicao(req),
          httpStatus: resposta.status,
          resposta: (await resposta.clone().json().catch(() => ({}))) as Prisma.InputJsonValue,
          code: (p.code ?? "").toString().slice(0, 100) || null,
          statusVenda: Number.isFinite(status) ? status : null,
          produtoCode: (p.product?.code ?? "").toString().slice(0, 50) || null,
          email: (p.customer?.email ?? "").toString().toLowerCase().slice(0, 254) || null,
          // Chamada recusada é de quem não tem a chave: guarda só um pedaço,
          // para ninguém encher o banco mandando lixo.
          payload: autorizado && payload ? (payload as Prisma.InputJsonValue) : undefined,
          corpoBruto: autorizado ? (payload ? null : corpo.slice(0, 20_000)) : corpo.slice(0, 2_000),
          duracaoMs: Date.now() - inicio,
        },
      });
    }
  } catch (erro) {
    console.error("[perfectpay] não consegui gravar o log do webhook:", erro);
  }
  return resposta;
}

/** Ping para conferir que a rota está de pé sem disparar uma venda falsa. */
export async function GET() {
  return NextResponse.json({
    ok: true,
    rota: "perfectpay",
    configurado: Boolean(process.env.PERFECTPAY_CHAVE_URL),
  });
}
