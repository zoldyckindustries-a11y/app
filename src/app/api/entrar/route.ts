import { NextResponse } from "next/server";
import { registrarEvento } from "@/lib/analytics";
import { COOKIE_SESSAO } from "@/lib/config";
import {
  bloqueado,
  contaPorEmail,
  criarSessao,
  limparFalhas,
  normalizarEmail,
  registrarFalha,
} from "@/lib/conta";
import { bancoConfigurado } from "@/lib/db";
import { ipDaRequisicao, opcoesCookieSessao } from "@/lib/sessao";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Login: só o e-mail da compra. */
export async function POST(req: Request) {
  if (!bancoConfigurado()) {
    return NextResponse.json(
      { erro: "A plataforma está sem configuração de banco. Avise o suporte." },
      { status: 503 }
    );
  }

  let corpo: { email?: string };
  try {
    corpo = await req.json();
  } catch {
    return NextResponse.json({ erro: "Requisição inválida." }, { status: 400 });
  }

  const email = normalizarEmail(String(corpo.email ?? ""));

  if (!email) {
    return NextResponse.json(
      { erro: "Digite o e-mail usado na compra." },
      { status: 400 }
    );
  }

  const chaves = [`conta:${email}`, `ip:${ipDaRequisicao(req)}`];

  try {
    if (await bloqueado(chaves)) {
      return NextResponse.json(
        { erro: "Muitas tentativas. Espere 15 minutos e tente de novo." },
        { status: 429 }
      );
    }

    const conta = await contaPorEmail(email);
    // Mesma mensagem para e-mail sem conta e para venda não aprovada.
    if (!conta) {
      await registrarFalha(chaves);
      return NextResponse.json(
        { erro: "Não encontrei uma compra aprovada com esse e-mail." },
        { status: 401 }
      );
    }

    await limparFalhas(chaves[0]);
    const token = await criarSessao(conta.telefone);
    registrarEvento("login", req.headers, { conta });
    const resposta = NextResponse.json({ ok: true });
    resposta.cookies.set(
      COOKIE_SESSAO,
      token,
      opcoesCookieSessao(new URL(req.url).protocol === "https:")
    );
    return resposta;
  } catch (erro) {
    console.error("[entrar] falha:", erro);
    return NextResponse.json(
      { erro: "Não consegui validar agora. Tente de novo em instantes." },
      { status: 500 }
    );
  }
}
