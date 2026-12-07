import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import PaginaProduto from "@/components/PaginaProduto";
import { montarAdicionaisPainel } from "@/lib/adicionais";
import { registrarEvento } from "@/lib/analytics";
import { bancoConfigurado, prisma } from "@/lib/db";
import { sincronizarGamificacao } from "@/lib/gamificacao";
import { calcularLiberacao } from "@/lib/liberacao";
import { APROVADO } from "@/lib/perfectpay";
import { contaAtual } from "@/lib/sessao";

export const dynamic = "force-dynamic";

function formatarTelefone(digitos: string): string {
  const d = (digitos ?? "").replace(/\D/g, "");
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return d;
}

export default async function RotaProduto({
  params,
  searchParams,
}: {
  params: Promise<{ codigo: string }>;
  searchParams: Promise<{ origem?: string }>;
}) {
  const conta = await contaAtual();
  if (!conta) redirect("/entrar");

  const { codigo } = await params;
  const codigoNorm = (codigo ?? "").trim().toUpperCase();

  const vendasAprovadas =
    !conta.demo && bancoConfigurado()
      ? await prisma().venda.findMany({
          where: { telefone: conta.telefone, status: APROVADO },
          select: { produtoCode: true },
        })
      : [];
  const codigosComprados = vendasAprovadas
    .map((v) => v.produtoCode ?? "")
    .filter(Boolean);

  const liberacao = calcularLiberacao(conta.criadoEm);
  const adicionais = montarAdicionaisPainel({
    upsell1: conta.upsell1,
    upsell2: conta.upsell2,
    codigos: codigosComprados,
    completo: liberacao.completo,
  });

  const produto = adicionais.find((p) => p.codigo === codigoNorm);
  if (!produto) notFound();

  const { origem } = await searchParams;
  registrarEvento("produto", await headers(), {
    conta,
    produto: produto.codigo,
    origem: origem === "email" ? "email" : "painel",
  });

  // Registra inspeção do módulo para XP/missão (idempotente no servidor)
  await sincronizarGamificacao(
    conta,
    {
      liberacao,
      modulosAtivos: adicionais.filter((a) => a.adquirido).length,
    },
    { tipo: "conhecer_modulo", alvo: produto.codigo }
  );

  return (
    <PaginaProduto
      produto={produto}
      alvoNome={conta.nome}
      alvoTelefoneFormatado={formatarTelefone(conta.alvoTelefone)}
      telefoneConta={conta.telefone.startsWith("00") ? "" : conta.telefone}
      emailConta={conta.email}
    />
  );
}
