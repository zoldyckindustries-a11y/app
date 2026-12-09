"use client";

import { useState } from "react";
import { Button } from "@/components/zl/ZapLensDS";

/**
 * Ações rápidas do dossiê: nova verificação de sincronização e exportação PDF.
 */
export default function AcoesDossie({
  ultimaSincronizacaoInicial,
}: {
  ultimaSincronizacaoInicial: string;
}) {
  const [verificando, setVerificando] = useState(false);
  const [sincTexto, setSincTexto] = useState(ultimaSincronizacaoInicial);
  const [atualizado, setAtualizado] = useState(false);

  function verificarAgora() {
    if (verificando) return;
    setVerificando(true);
    setAtualizado(false);
    setTimeout(() => {
      const agora = new Intl.DateTimeFormat("pt-BR", {
        hour: "2-digit",
        minute: "2-digit",
        timeZone: "America/Sao_Paulo",
      }).format(new Date());
      setSincTexto(`hoje às ${agora}`);
      setVerificando(false);
      setAtualizado(true);
    }, 1100);
  }

  return (
    <div
      className="zl-row-between print:hidden"
      style={{
        flexWrap: "wrap",
        gap: "var(--space-2)",
        paddingTop: "var(--space-3)",
        borderTop: "1px solid rgba(15,15,13,0.14)",
      }}
    >
      <span className="data" style={{ color: "var(--paper-muted)" }}>
        SINCRONIZAÇÃO: <strong style={{ color: "var(--on-paper)" }}>{sincTexto}</strong>
      </span>
      <div className="zl-row">
        <Button
          variant="secondary"
          size="sm"
          icon={atualizado ? "check" : "foco"}
          disabled={verificando}
          onClick={verificarAgora}
        >
          {verificando
            ? "Verificando..."
            : atualizado
              ? "Sincronizado"
              : "Atualizar"}
        </Button>

        <Button
          variant="secondary"
          size="sm"
          icon="relatorio"
          onClick={() => window.print()}
        >
          Exportar PDF
        </Button>
      </div>
    </div>
  );
}
