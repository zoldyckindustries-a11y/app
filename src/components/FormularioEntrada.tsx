"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Botao, Campo, Erro, enviarJson } from "./Campo";

/**
 * Login: só o e-mail da compra.
 */
export default function FormularioEntrada() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  const emailLimpo = email.trim().toLowerCase();
  const podeEnviar = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(emailLimpo);

  async function enviar(evento: React.FormEvent) {
    evento.preventDefault();
    if (!podeEnviar || enviando) return;
    setEnviando(true);
    setErro("");
    const problema = await enviarJson("/api/entrar", { email: emailLimpo });
    if (problema) {
      setErro(problema);
      setEnviando(false);
      return;
    }
    // replace, não push: o botão voltar não deve retornar ao login.
    router.replace("/relatorio");
    router.refresh();
  }

  return (
    <form onSubmit={enviar} className="mt-6 space-y-4" noValidate>
      <Campo
        id="email"
        rotulo="Seu e-mail"
        type="email"
        inputMode="email"
        autoComplete="email"
        autoCapitalize="none"
        spellCheck={false}
        placeholder="Digite seu e-mail aqui"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
      />
      <Erro texto={erro} />
      <Botao
        enviando={enviando}
        rotulo="Acessar meu relatório"
        rotuloEnviando="Acessando"
        disabled={!podeEnviar}
      />
    </form>
  );
}
