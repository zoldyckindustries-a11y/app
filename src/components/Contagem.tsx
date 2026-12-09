"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

function partes(restanteMs: number) {
  return {
    dias: Math.floor(restanteMs / 86_400_000),
    horas: Math.floor((restanteMs % 86_400_000) / 3_600_000),
    minutos: Math.floor((restanteMs % 3_600_000) / 60_000),
    segundos: Math.floor((restanteMs % 60_000) / 1000),
  };
}

export default function Contagem({ liberaEm }: { liberaEm: number }) {
  const router = useRouter();
  const [restante, setRestante] = useState<number | null>(null);
  const [pediuRefresh, setPediuRefresh] = useState(false);

  useEffect(() => {
    function tique() {
      const falta = Math.max(0, liberaEm - Date.now());
      setRestante(falta);
      if (falta === 0 && !pediuRefresh) {
        setPediuRefresh(true);
        router.refresh();
      }
    }
    tique();
    const id = setInterval(tique, 1000);
    return () => clearInterval(id);
  }, [liberaEm, pediuRefresh, router]);

  if (restante === null) {
    return (
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: "var(--space-2)",
        }}
        aria-hidden
      >
        {[0, 1, 2, 3].map((i) => (
          <div
            key={i}
            style={{
              height: 56,
              borderRadius: "var(--radius-sm)",
              background: "var(--surface-2)",
              border: "1px solid var(--line)",
            }}
          />
        ))}
      </div>
    );
  }

  const { dias, horas, minutos, segundos } = partes(restante);
  const caixas = [
    { valor: dias, rotulo: "DIAS" },
    { valor: horas, rotulo: "HORAS" },
    { valor: minutos, rotulo: "MIN" },
    { valor: segundos, rotulo: "SEG" },
  ];

  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(4, 1fr)",
        gap: "var(--space-2)",
      }}
      role="timer"
      aria-live="off"
      aria-label={`Liberação completa em ${dias} dias, ${horas} horas e ${minutos} minutos`}
    >
      {caixas.map((c) => (
        <div
          key={c.rotulo}
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            padding: "10px 6px",
            borderRadius: "var(--radius-sm)",
            border: "1px solid var(--line)",
            background: "var(--surface-2)",
          }}
        >
          <span className="data-lg" style={{ color: "var(--signal-ink)" }}>
            {String(c.valor).padStart(2, "0")}
          </span>
          <span
            className="eyebrow zl-faint"
            style={{ marginTop: 4, fontSize: 9.5 }}
          >
            {c.rotulo}
          </span>
        </div>
      ))}
    </div>
  );
}
