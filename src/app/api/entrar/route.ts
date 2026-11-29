import { NextResponse } from "next/server";
import { COOKIE_SESSAO } from "@/lib/config";
import {
  autenticar,
  bloqueado,
  criarSessao,
  limparFalhas,
  normalizarEmail,
  normalizarTelefone,
  registrarFalha,
} from "@/lib/conta";
import { bancoConfigurado } from "@/lib/db";
import { ipDaRequisicao, opcoesCookieSessao } from "@/lib/sessao";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Login: telefone ou e-mail + senha. */
export async function POST(req: Request) {
  if (!bancoConfigurado()) {
    return NextResponse.json(
      { erro: "A plataforma está sem configuração de banco. Avise o suporte." },
      { status: 503 }
    );
  }

  let corpo: { login?: string; senha?: string };
  try {
    corpo = await req.json();
  } catch {
    return NextResponse.json({ erro: "Requisição inválida." }, { status: 400 });
  }

  const bruto = String(corpo.login ?? "").trim();
  const senha = String(corpo.senha ?? "");
  const login = normalizarTelefone(bruto) || normalizarEmail(bruto);

  if (!login) {
    return NextResponse.json(
      { erro: "Digite o telefone com DDD ou o e-mail da compra." },
      { status: 400 }
    );
  }
  if (!senha) {
    return NextResponse.json({ erro: "Digite sua senha." }, { status: 400 });
  }

  const chaves = [`conta:${login}`, `ip:${ipDaRequisicao(req)}`];

  try {
    if (await bloqueado(chaves)) {
      return NextResponse.json(
        { erro: "Muitas tentativas. Espere 15 minutos e tente de novo." },
        { status: 429 }
      );
    }

    const conta = await autenticar(login, senha);
    // Mensagem única para conta inexistente, senha errada, conta sem senha e
    // venda não aprovada — distinguir entregaria quem tem conta aqui.
    if (!conta) {
      await registrarFalha(chaves);
      return NextResponse.json(
        { erro: "Login ou senha não confere. Se é seu primeiro acesso, crie sua senha." },
        { status: 401 }
      );
    }

    await limparFalhas(chaves[0]);
    const token = await criarSessao(conta.telefone);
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
