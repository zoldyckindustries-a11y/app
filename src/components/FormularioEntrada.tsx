"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/zl/ZapLensDS";
import { enviarJson } from "./Campo";

/**
 * Login: somente o e-mail da compra, no Design System ZapLens.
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
    router.replace("/relatorio");
    router.refresh();
  }

  return (
    <form onSubmit={enviar} className="zl-stack" style={{ gap: "var(--space-3)" }} noValidate>
      <div>
        <label htmlFor="email" className="zl-label">
          E-mail do agente
        </label>
        <input
          id="email"
          name="email"
          type="email"
          inputMode="email"
          autoComplete="email"
          autoCapitalize="none"
          spellCheck={false}
          placeholder="agente@email.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="zl-input"
        />
      </div>

      {erro ? (
        <p
          className="small"
          style={{
            margin: 0,
            padding: "8px 10px",
            borderRadius: "var(--radius-sm)",
            background: "var(--stamp-soft)",
            border: "1px solid var(--stamp)",
            color: "var(--stamp)",
          }}
        >
          {erro}
        </p>
      ) : null}

      <Button
        type="submit"
        variant="primary"
        size="lg"
        block
        disabled={!podeEnviar || enviando}
        iconRight={enviando ? undefined : "seta"}
      >
        {enviando ? "Autenticando..." : "Acessar meu relatório"}
      </Button>
    </form>
  );
}
