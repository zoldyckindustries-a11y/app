import { NextResponse } from "next/server";
import { bancoConfigurado, prisma } from "@/lib/db";
import { sincronizarGamificacao } from "@/lib/gamificacao";
import { calcularLiberacao } from "@/lib/liberacao";
import { APROVADO } from "@/lib/perfectpay";
import { contaAtual } from "@/lib/sessao";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

async function contarModulosAtivos(telefone: string, upsell1: boolean, upsell2: boolean, demo?: boolean) {
  if (demo || !bancoConfigurado()) return (upsell1 ? 1 : 0) + (upsell2 ? 1 : 0);
  const vendas = await prisma().venda.findMany({
    where: { telefone, status: APROVADO },
    select: { produtoCode: true },
  });
  const set = new Set(vendas.map((v) => (v.produtoCode ?? "").toUpperCase()).filter(Boolean));
  if (upsell1) set.add("PPPBFORI");
  if (upsell2) set.add("PPPBFORD");
  set.delete("PPPBFORA");
  return set.size;
}

export async function GET() {
  const conta = await contaAtual();
  if (!conta) {
    return NextResponse.json({ erro: "Não autenticado." }, { status: 401 });
  }

  const liberacao = calcularLiberacao(conta.criadoEm);
  const modulosAtivos = await contarModulosAtivos(
    conta.telefone,
    conta.upsell1,
    conta.upsell2,
    conta.demo
  );

  const resultado = await sincronizarGamificacao(conta, {
    liberacao,
    modulosAtivos,
  });

  return NextResponse.json(resultado);
}

export async function POST(req: Request) {
  const conta = await contaAtual();
  if (!conta) {
    return NextResponse.json({ erro: "Não autenticado." }, { status: 401 });
  }

  let corpo: {
    acao?: "explorar_secao" | "conhecer_modulo" | "resgatar_missao";
    alvo?: string;
  };
  try {
    corpo = await req.json();
  } catch {
    return NextResponse.json({ erro: "Requisição inválida." }, { status: 400 });
  }

  if (
    corpo.acao !== "explorar_secao" &&
    corpo.acao !== "conhecer_modulo" &&
    corpo.acao !== "resgatar_missao"
  ) {
    return NextResponse.json({ erro: "Ação inválida." }, { status: 400 });
  }

  const liberacao = calcularLiberacao(conta.criadoEm);
  const modulosAtivos = await contarModulosAtivos(
    conta.telefone,
    conta.upsell1,
    conta.upsell2,
    conta.demo
  );

  const resultado = await sincronizarGamificacao(
    conta,
    { liberacao, modulosAtivos },
    { tipo: corpo.acao, alvo: String(corpo.alvo ?? "").trim() }
  );

  return NextResponse.json(resultado);
}
