import { NextResponse } from "next/server";
import { registrarEvento } from "@/lib/analytics";
import { COOKIE_SESSAO } from "@/lib/config";
import {
  bloqueado,
  conferirCodigo,
  criarSessao,
  definirSenha,
  limparFalhas,
  normalizarTelefone,
  registrarFalha,
} from "@/lib/conta";
import { bancoConfigurado } from "@/lib/db";
import { validarSenha } from "@/lib/senha";
import { ipDaRequisicao, opcoesCookieSessao } from "@/lib/sessao";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Primeiro acesso e "esqueci minha senha": telefone da compra + código de 6
 * dígitos do e-mail de entrega + senha nova. Já entra logado.
 *
 * Troca a senha e encerra todas as sessões abertas da conta: quem esqueceu a
 * senha pode estar recuperando uma conta que outra pessoa usou.
 */
export async function POST(req: Request) {
  if (!bancoConfigurado()) {
    return NextResponse.json(
      { erro: "A plataforma está sem configuração de banco. Avise o suporte." },
      { status: 503 }
    );
  }

  let corpo: { telefone?: string; codigo?: string; senha?: string };
  try {
    corpo = await req.json();
  } catch {
    return NextResponse.json({ erro: "Requisição inválida." }, { status: 400 });
  }

  const telefone = normalizarTelefone(String(corpo.telefone ?? ""));
  const codigo = String(corpo.codigo ?? "").replace(/\D/g, "");
  const senha = String(corpo.senha ?? "");

  if (!telefone) {
    return NextResponse.json(
      { erro: "Digite o telefone com DDD que você usou no pagamento." },
      { status: 400 }
    );
  }
  if (codigo.length !== 4) {
    return NextResponse.json({ erro: "O código tem 4 dígitos." }, { status: 400 });
  }
  const problema = validarSenha(senha);
  if (problema) return NextResponse.json({ erro: problema }, { status: 400 });

  // Chave separada do login: errar o código não deve travar quem lembra a
  // senha, e vice-versa.
  const chaves = [`conta:codigo:${telefone}`, `ip:${ipDaRequisicao(req)}`];

  try {
    if (await bloqueado(chaves)) {
      return NextResponse.json(
        { erro: "Muitas tentativas. Espere 15 minutos e tente de novo." },
        { status: 429 }
      );
    }

    const conta = await conferirCodigo(telefone, codigo);
    if (!conta) {
      await registrarFalha(chaves);
      return NextResponse.json({ erro: "Telefone ou código não confere." }, { status: 401 });
    }

    await definirSenha(conta.telefone, senha);
    await limparFalhas(chaves[0]);

    const token = await criarSessao(conta.telefone);
    registrarEvento("senha", req.headers, { conta });
    const resposta = NextResponse.json({ ok: true });
    resposta.cookies.set(
      COOKIE_SESSAO,
      token,
      opcoesCookieSessao(new URL(req.url).protocol === "https:")
    );
    return resposta;
  } catch (erro) {
    console.error("[senha/criar] falha:", erro);
    return NextResponse.json(
      { erro: "Não consegui salvar agora. Tente de novo em instantes." },
      { status: 500 }
    );
  }
}
