import { NextResponse } from "next/server";
import { adminAutenticado } from "@/lib/admin";
import { PRAZO_DIAS } from "@/lib/config";
import {
  criarLinkAcesso,
  gerarCodigo,
  normalizarEmail,
  normalizarTelefone,
  registrarVenda,
} from "@/lib/conta";
import { bancoConfigurado, prisma } from "@/lib/db";
import { emailConfigurado, enviarAcesso } from "@/lib/email";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function selecionarCampos() {
  return {
    telefone: true,
    email: true,
    comprador: true,
    nome: true,
    alvoTelefone: true,
    codigo: true,
    criadoEm: true,
    pago: true,
    upsell1: true,
    upsell2: true,
  } as const;
}

export async function GET(req: Request) {
  if (!(await adminAutenticado())) {
    return NextResponse.json({ erro: "Não autorizado." }, { status: 401 });
  }
  if (!bancoConfigurado()) {
    return NextResponse.json({ erro: "Banco não configurado." }, { status: 503 });
  }

  const q = (new URL(req.url).searchParams.get("q") ?? "").trim();
  const digitos = q.replace(/\D/g, "");

  const contas = await prisma().conta.findMany({
    where: q
      ? {
          OR: [
            ...(digitos ? [{ telefone: { contains: digitos } }, { alvoTelefone: { contains: digitos } }] : []),
            { email: { contains: q, mode: "insensitive" } },
            { nome: { contains: q, mode: "insensitive" } },
            { comprador: { contains: q, mode: "insensitive" } },
          ],
        }
      : undefined,
    orderBy: { criadoEm: "desc" },
    take: 60,
    select: selecionarCampos(),
  });

  return NextResponse.json({
    contas: contas.map((c) => ({ ...c, criadoEm: c.criadoEm.getTime() })),
  });
}

export async function POST(req: Request) {
  if (!(await adminAutenticado())) {
    return NextResponse.json({ erro: "Não autorizado." }, { status: 401 });
  }
  if (!bancoConfigurado()) {
    return NextResponse.json({ erro: "Banco não configurado." }, { status: 503 });
  }

  let corpo: {
    telefone?: string;
    email?: string;
    nome?: string;
    alvoTelefone?: string;
    upsell1?: boolean;
    upsell2?: boolean;
    enviarEmail?: boolean;
    liberarAgora?: boolean;
  };
  try {
    corpo = await req.json();
  } catch {
    return NextResponse.json({ erro: "JSON inválido." }, { status: 400 });
  }

  const telefone = normalizarTelefone(String(corpo.telefone ?? ""));
  if (!telefone) {
    return NextResponse.json(
      { erro: "Digite um telefone válido com DDD (10 ou 11 dígitos)." },
      { status: 400 }
    );
  }

  const emailBruto = String(corpo.email ?? "").trim();
  const email = emailBruto ? normalizarEmail(emailBruto) : "";
  if (emailBruto && !email) {
    return NextResponse.json({ erro: "E-mail inválido." }, { status: 400 });
  }
  if (corpo.enviarEmail && !email) {
    return NextResponse.json(
      { erro: "Informe um e-mail para enviar as credenciais." },
      { status: 400 }
    );
  }

  const nome = String(corpo.nome ?? "").trim();
  const alvoTelefone = normalizarTelefone(String(corpo.alvoTelefone ?? "")) || telefone;

  const resultado = await registrarVenda({
    telefone,
    email,
    comprador: nome,
    alvoNome: nome,
    alvoTelefone,
    principal: true,
    upsell1: corpo.upsell1 === true,
    upsell2: corpo.upsell2 === true,
  });

  if (!resultado) {
    return NextResponse.json({ erro: "Falha ao criar conta." }, { status: 500 });
  }

  let { conta } = resultado;
  if (corpo.liberarAgora) {
    const recuado = new Date(Date.now() - (PRAZO_DIAS + 1) * 86_400_000);
    await prisma().conta.update({
      where: { telefone: conta.telefone },
      data: { criadoEm: recuado },
    });
    conta = { ...conta, criadoEm: recuado.getTime() };
  }

  let emailEnviado = false;
  let erroEmail = "";
  if (corpo.enviarEmail && email) {
    if (!emailConfigurado()) {
      erroEmail = "Resend não configurado (RESEND_API_KEY / EMAIL_REMETENTE).";
    } else {
      try {
        const token = await criarLinkAcesso(conta.telefone);
        await enviarAcesso({
          email,
          nome: conta.comprador || conta.nome || nome,
          telefone: conta.telefone,
          codigo: conta.codigo,
          token,
          origem: new URL(req.url).origin,
        });
        emailEnviado = true;
      } catch (erro) {
        erroEmail = erro instanceof Error ? erro.message : "Erro ao enviar via Resend.";
      }
    }
  }

  return NextResponse.json(
    {
      ok: true,
      nova: resultado.nova,
      conta: {
        telefone: conta.telefone,
        email: conta.email,
        comprador: conta.comprador,
        nome: conta.nome,
        alvoTelefone: conta.alvoTelefone,
        codigo: conta.codigo,
        criadoEm: conta.criadoEm,
        pago: conta.pago,
        upsell1: conta.upsell1,
        upsell2: conta.upsell2,
      },
      emailEnviado,
      erroEmail,
    },
    { status: resultado.nova ? 201 : 200 }
  );
}

export async function PATCH(req: Request) {
  if (!(await adminAutenticado())) {
    return NextResponse.json({ erro: "Não autorizado." }, { status: 401 });
  }
  if (!bancoConfigurado()) {
    return NextResponse.json({ erro: "Banco não configurado." }, { status: 503 });
  }

  let corpo: {
    telefone?: string;
    acao?:
      | "liberar_agora"
      | "alternar_pago"
      | "alternar_upsell1"
      | "alternar_upsell2"
      | "novo_codigo"
      | "reenviar_email"
      | "editar_nome";
    nome?: string;
  };
  try {
    corpo = await req.json();
  } catch {
    return NextResponse.json({ erro: "JSON inválido." }, { status: 400 });
  }

  const telefone = normalizarTelefone(String(corpo.telefone ?? ""));
  if (!telefone || !corpo.acao) {
    return NextResponse.json({ erro: "Parâmetros inválidos." }, { status: 400 });
  }

  const db = prisma();
  const atual = await db.conta.findUnique({
    where: { telefone },
    select: selecionarCampos(),
  });
  if (!atual) {
    return NextResponse.json({ erro: "Usuário não encontrado." }, { status: 404 });
  }

  if (corpo.acao === "reenviar_email") {
    if (!atual.email) {
      return NextResponse.json({ erro: "Este usuário não tem e-mail cadastrado." }, { status: 400 });
    }
    if (!emailConfigurado()) {
      return NextResponse.json(
        { erro: "Resend não configurado (RESEND_API_KEY / EMAIL_REMETENTE)." },
        { status: 503 }
      );
    }
    const token = await criarLinkAcesso(atual.telefone);
    await enviarAcesso({
      email: atual.email,
      nome: atual.comprador || atual.nome,
      telefone: atual.telefone,
      codigo: atual.codigo,
      token,
      origem: new URL(req.url).origin,
    });
    return NextResponse.json({ ok: true, emailEnviado: true });
  }

  if (corpo.acao === "editar_nome") {
    const nome = String(corpo.nome ?? "").replace(/\s+/g, " ").trim().slice(0, 120);
    const atualizada = await db.conta.update({
      where: { telefone },
      data: { comprador: nome },
      select: selecionarCampos(),
    });
    return NextResponse.json({
      ok: true,
      conta: { ...atualizada, criadoEm: atualizada.criadoEm.getTime() },
    });
  }

  const dados =
    corpo.acao === "liberar_agora"
      ? { criadoEm: new Date(Date.now() - (PRAZO_DIAS + 1) * 86_400_000) }
      : corpo.acao === "alternar_pago"
        ? { pago: !atual.pago }
        : corpo.acao === "alternar_upsell1"
          ? { upsell1: !atual.upsell1 }
          : corpo.acao === "alternar_upsell2"
            ? { upsell2: !atual.upsell2 }
            : { codigo: gerarCodigo() };

  const atualizada = await db.conta.update({
    where: { telefone },
    data: dados,
    select: selecionarCampos(),
  });

  if (corpo.acao === "alternar_pago" && !atualizada.pago) {
    await db.sessao.deleteMany({ where: { telefone } });
  }

  return NextResponse.json({
    ok: true,
    conta: { ...atualizada, criadoEm: atualizada.criadoEm.getTime() },
  });
}

export async function DELETE(req: Request) {
  if (!(await adminAutenticado())) {
    return NextResponse.json({ erro: "Não autorizado." }, { status: 401 });
  }
  if (!bancoConfigurado()) {
    return NextResponse.json({ erro: "Banco não configurado." }, { status: 503 });
  }

  let corpo: { telefone?: string };
  try {
    corpo = await req.json();
  } catch {
    return NextResponse.json({ erro: "JSON inválido." }, { status: 400 });
  }

  const telefone = normalizarTelefone(String(corpo.telefone ?? ""));
  if (!telefone) {
    return NextResponse.json({ erro: "Telefone inválido." }, { status: 400 });
  }

  await prisma().conta.delete({ where: { telefone } });
  return NextResponse.json({ ok: true });
}
