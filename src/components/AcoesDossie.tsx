"use client";

import { useState } from "react";
import { Check, Printer, RefreshCw } from "lucide-react";

/**
 * Ações rápidas do dossiê: simular nova verificação de sincronização e
 * exportar o relatório via impressão/PDF do navegador.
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
    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-base-line pt-3 print:hidden">
      <p className="text-[11px] text-texto-dim">
        Última sincronização:{" "}
        <span className="font-medium text-texto-mute">{sincTexto}</span>
      </p>
      <div className="flex items-center gap-1.5">
        <button
          type="button"
          onClick={verificarAgora}
          disabled={verificando}
          className="flex items-center gap-1.5 rounded-lg border border-base-line bg-base-panel px-2.5 py-1.5 text-[11.5px] font-medium text-texto-mute transition hover:border-zap/40 hover:text-texto disabled:opacity-60"
        >
          {atualizado ? (
            <Check className="h-3 w-3 text-zap" />
          ) : (
            <RefreshCw className={`h-3 w-3 ${verificando ? "animate-spin text-zap" : ""}`} />
          )}
          {verificando ? "Verificando..." : atualizado ? "Sincronizado" : "Atualizar"}
        </button>

        <button
          type="button"
          onClick={() => window.print()}
          className="flex items-center gap-1.5 rounded-lg border border-base-line bg-base-panel px-2.5 py-1.5 text-[11.5px] font-medium text-texto-mute transition hover:border-base-line/80 hover:text-texto"
        >
          <Printer className="h-3 w-3" />
          Exportar PDF
        </button>
      </div>
    </div>
  );
}
