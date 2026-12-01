import { NextResponse } from "next/server";
import { COOKIE_SESSAO } from "@/lib/config";
import {
  apenasDigitos,
  bloqueado,
  conferirCodigo,
  criarSessao,
  limparFalhas,
  normalizarTelefone,
  registrarFalha,
} from "@/lib/conta";
import { bancoConfigurado } from "@/lib/db";
import { ipDaRequisicao, opcoesCookieSessao } from "@/lib/sessao";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/** Login: número de telefone + código numérico de 4 dígitos. */
export async function POST(req: Request) {
  if (!bancoConfigurado()) {
    return NextResponse.json(
      { erro: "A plataforma está sem configuração de banco. Avise o suporte." },
      { status: 503 }
    );
  }

  let corpo: { telefone?: string; codigo?: string };
  try {
    corpo = await req.json();
  } catch {
    return NextResponse.json({ erro: "Requisição inválida." }, { status: 400 });
  }

  const telefone = normalizarTelefone(String(corpo.telefone ?? ""));
  const codigo = apenasDigitos(String(corpo.codigo ?? ""));

  if (!telefone) {
    return NextResponse.json(
      { erro: "Digite o telefone com DDD usado na compra." },
      { status: 400 }
    );
  }
  if (codigo.length !== 4) {
    return NextResponse.json(
      { erro: "Digite o código numérico de 4 dígitos." },
      { status: 400 }
    );
  }

  const chaves = [`conta:${telefone}`, `ip:${ipDaRequisicao(req)}`];

  try {
    if (await bloqueado(chaves)) {
      return NextResponse.json(
        { erro: "Muitas tentativas. Espere 15 minutos e tente de novo." },
        { status: 429 }
      );
    }

    const conta = await conferirCodigo(telefone, codigo);
    // Mensagem única para conta inexistente, código errado ou venda não aprovada.
    if (!conta) {
      await registrarFalha(chaves);
      return NextResponse.json(
        { erro: "Telefone ou código não confere." },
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
