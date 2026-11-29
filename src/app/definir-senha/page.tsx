import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { redirect } from "next/navigation";
import FormularioDefinirSenha from "@/components/FormularioDefinirSenha";
import { contaAtual } from "@/lib/sessao";

export const dynamic = "force-dynamic";

/**
 * Criar a senha (quem entrou pelo link do e-mail ou pelo redirect pós-compra
 * e ainda não tem uma) ou trocar a senha. Exige sessão.
 */
export default async function DefinirSenha() {
  const conta = await contaAtual();
  if (!conta) redirect("/entrar");
  // Na conta de demonstração local não há o que gravar.
  if (conta.demo) redirect("/relatorio");

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[26rem] flex-col justify-center px-4 py-10">
      <div className="animate-subir">
        <div className="mb-6 flex items-center gap-2 text-acento">
          <ShieldCheck className="h-5 w-5" />
          <span className="text-[13px] font-semibold uppercase tracking-wider">
            Detective White
          </span>
        </div>

        {conta.temSenha ? (
          <>
            <h1 className="text-[26px] font-bold leading-tight tracking-tight">Trocar senha</h1>
            <p className="mt-2 text-[14px] leading-relaxed text-texto-mute">
              Os outros aparelhos conectados nesta conta vão precisar entrar de
              novo com a senha nova.
            </p>
          </>
        ) : (
          <>
            <h1 className="text-[26px] font-bold leading-tight tracking-tight">
              Crie sua senha para continuar
            </h1>
            <p className="mt-2 text-[14px] leading-relaxed text-texto-mute">
              Seu acesso foi liberado. Crie uma senha agora: com ela e o
              telefone ou e-mail da compra você entra de qualquer aparelho.
            </p>
          </>
        )}

        <FormularioDefinirSenha temSenha={conta.temSenha} />

        {conta.temSenha ? (
          <Link
            href="/relatorio"
            className="mt-8 inline-flex items-center gap-1.5 text-[12.5px] text-texto-dim hover:text-texto-mute"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Voltar ao relatório
          </Link>
        ) : null}
      </div>
    </main>
  );
}
