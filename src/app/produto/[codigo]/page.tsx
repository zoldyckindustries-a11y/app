import { notFound, redirect } from "next/navigation";
import { ADICIONAIS } from "@/lib/adicionais";

export const dynamic = "force-dynamic";

/** Redireciona links antigos /produto/<codigo> para o slug limpo /ferramentas/<slug>. */
export default async function RedirecionarProduto({
  params,
}: {
  params: Promise<{ codigo: string }>;
}) {
  const { codigo } = await params;
  const norm = (codigo ?? "").trim().toUpperCase();
  const produto = ADICIONAIS.find(
    (p) => p.codigo === norm || p.slug === (codigo ?? "").trim().toLowerCase()
  );
  if (!produto) notFound();
  redirect(`/ferramentas/${produto.slug}`);
}
