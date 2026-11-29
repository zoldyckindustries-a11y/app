import Link from "next/link";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { redirect } from "next/navigation";
import FormularioCriarSenha from "@/components/FormularioCriarSenha";
import { contaAtual } from "@/lib/sessao";

export const dynamic = "force-dynamic";

/** Primeiro acesso e recuperação de senha, sem estar logado. */
export default async function CriarSenha() {
  if (await contaAtual()) redirect("/relatorio");

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[26rem] flex-col justify-center px-4 py-10">
      <div className="animate-subir">
        <div className="mb-6 flex items-center gap-2 text-acento">
          <ShieldCheck className="h-5 w-5" />
          <span className="text-[13px] font-semibold uppercase tracking-wider">
            Detective White
          </span>
        </div>

        <h1 className="text-[26px] font-bold leading-tight tracking-tight">Criar sua senha</h1>
        <p className="mt-2 text-[14px] leading-relaxed text-texto-mute">
          Serve para o primeiro acesso e para quem esqueceu a senha. Informe o
          telefone do pagamento e o código de 6 dígitos que enviamos no e-mail.
        </p>

        <FormularioCriarSenha />

        <Link
          href="/entrar"
          className="mt-8 inline-flex items-center gap-1.5 text-[12.5px] text-texto-dim hover:text-texto-mute"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Já tenho senha
        </Link>
      </div>
    </main>
  );
}
