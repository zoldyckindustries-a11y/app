"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ShieldCheck } from "lucide-react";
import { Botao, CampoSenha, Erro, enviarJson } from "./Campo";

export default function LoginAdmin() {
  const router = useRouter();
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  async function enviar(e: React.FormEvent) {
    e.preventDefault();
    if (!senha || enviando) return;
    setEnviando(true);
    setErro("");
    const problema = await enviarJson("/api/admin/entrar", { senha });
    if (problema) {
      setErro(problema);
      setEnviando(false);
      return;
    }
    router.refresh();
  }

  return (
    <main className="mx-auto flex min-h-dvh w-full max-w-[26rem] flex-col justify-center px-4 py-10">
      <div className="animate-subir">
        <div className="mb-6 flex items-center gap-2 text-zap">
          <ShieldCheck className="h-5 w-5" />
          <span className="text-[13px] font-semibold uppercase tracking-wider">
            Detective White · Admin
          </span>
        </div>

        <h1 className="text-[26px] font-bold leading-tight tracking-tight">
          Acesso administrativo
        </h1>
        <p className="mt-2 text-[14px] leading-relaxed text-texto-mute">
          Digite a senha de administrador para criar e gerenciar usuários.
        </p>

        <form onSubmit={enviar} className="mt-6 space-y-4" noValidate>
          <CampoSenha
            id="senha-admin"
            rotulo="Senha de administrador"
            autoComplete="current-password"
            value={senha}
            onChange={(e) => setSenha(e.target.value)}
          />
          <Erro texto={erro} />
          <Botao
            enviando={enviando}
            rotulo="Entrar no Admin"
            rotuloEnviando="Verificando"
            disabled={!senha}
          />
        </form>
      </div>
    </main>
  );
}
