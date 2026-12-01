import { NextResponse } from "next/server";
import {
  COOKIE_ADMIN,
  adminConfigurado,
  criarCookieAdmin,
  verificarSenhaAdmin,
} from "@/lib/admin";
import { bloqueado, limparFalhas, registrarFalha } from "@/lib/conta";
import { bancoConfigurado } from "@/lib/db";
import { ipDaRequisicao } from "@/lib/sessao";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  if (!adminConfigurado()) {
    return NextResponse.json(
      { erro: "ADMIN_SENHA não configurada no servidor." },
      { status: 503 }
    );
  }

  let corpo: { senha?: string };
  try {
    corpo = await req.json();
  } catch {
    return NextResponse.json({ erro: "Requisição inválida." }, { status: 400 });
  }

  const senha = String(corpo.senha ?? "");
  if (!senha) {
    return NextResponse.json({ erro: "Digite a senha de administrador." }, { status: 400 });
  }

  const chaveIp = `ip:admin:${ipDaRequisicao(req)}`;
  const usarBanco = bancoConfigurado();

  try {
    if (usarBanco && (await bloqueado([chaveIp]))) {
      return NextResponse.json(
        { erro: "Muitas tentativas. Espere 15 minutos e tente de novo." },
        { status: 429 }
      );
    }

    if (!verificarSenhaAdmin(senha)) {
      if (usarBanco) await registrarFalha([chaveIp]);
      return NextResponse.json({ erro: "Senha incorreta." }, { status: 401 });
    }

    if (usarBanco) await limparFalhas(chaveIp);

    const cookie = await criarCookieAdmin();
    const resposta = NextResponse.json({ ok: true });
    resposta.cookies.set(COOKIE_ADMIN, cookie, {
      httpOnly: true,
      sameSite: "lax",
      secure: new URL(req.url).protocol === "https:",
      path: "/",
      maxAge: 7 * 24 * 60 * 60,
    });
    return resposta;
  } catch (erro) {
    console.error("[admin/entrar] falha:", erro);
    return NextResponse.json(
      { erro: "Não consegui validar agora." },
      { status: 500 }
    );
  }
}
