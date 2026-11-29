import { NextResponse } from "next/server";
import {
  bloqueado,
  contaDaSessao,
  definirSenha,
  limparFalhas,
  registrarFalha,
  senhaConfere,
} from "@/lib/conta";
import { bancoConfigurado } from "@/lib/db";
import { validarSenha } from "@/lib/senha";
import { ipDaRequisicao, tokenAtual } from "@/lib/sessao";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

/**
 * Criar ou trocar a senha estando logado.
 *
 * - Conta que ainda não tem senha (entrou pelo link do e-mail ou pelo redirect
 *   pós-compra): só a senha nova. A sessão já prova quem é.
 * - Conta que já tem senha: exige a senha atual, senão uma sessão esquecida
 *   num computador emprestado bastaria para tomar a conta.
 *
 * As outras sessões da conta são encerradas; a de quem trocou continua.
 */
export async function POST(req: Request) {
  if (!bancoConfigurado()) {
    return NextResponse.json({ erro: "Sem configuração de banco." }, { status: 503 });
  }

  let corpo: { senhaAtual?: string; senha?: string };
  try {
    corpo = await req.json();
  } catch {
    return NextResponse.json({ erro: "Requisição inválida." }, { status: 400 });
  }

  try {
    const token = await tokenAtual();
    const conta = await contaDaSessao(token);
    if (!conta) {
      return NextResponse.json({ erro: "Sua sessão expirou. Entre de novo." }, { status: 401 });
    }

    const senha = String(corpo.senha ?? "");
    const problema = validarSenha(senha);
    if (problema) return NextResponse.json({ erro: problema }, { status: 400 });

    if (conta.temSenha) {
      const chaves = [`conta:troca:${conta.telefone}`, `ip:${ipDaRequisicao(req)}`];
      if (await bloqueado(chaves)) {
        return NextResponse.json(
          { erro: "Muitas tentativas. Espere 15 minutos e tente de novo." },
          { status: 429 }
        );
      }
      if (!(await senhaConfere(conta.telefone, String(corpo.senhaAtual ?? "")))) {
        await registrarFalha(chaves);
        return NextResponse.json({ erro: "A senha atual não confere." }, { status: 401 });
      }
      await limparFalhas(chaves[0]);
    }

    await definirSenha(conta.telefone, senha, token);
    return NextResponse.json({ ok: true });
  } catch (erro) {
    console.error("[senha/alterar] falha:", erro);
    return NextResponse.json(
      { erro: "Não consegui salvar agora. Tente de novo em instantes." },
      { status: 500 }
    );
  }
}
