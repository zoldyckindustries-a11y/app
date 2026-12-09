"use client";

import { useState } from "react";
import type { EstadoGamificacao } from "@/lib/gamificacao-tipos";
import {
  Button,
  Card,
  Icon,
  MissionItem,
  Tag,
  XPMeter,
  fmtBR,
  pad2,
  type IconName,
} from "@/components/zl/ZapLensDS";

const ICONE_CONQUISTA: Record<string, IconName> = {
  sparkles: "xp",
  compass: "foco",
  flame: "alerta",
  calendar: "missoes",
  layers: "produtos",
  award: "patente",
  crown: "patente",
};

const DATA_CURTA = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "America/Sao_Paulo",
});

type FiltroMissao = "todas" | "diaria" | "jornada" | "especial";

export default function AbaMissoes({
  gamificacao,
  resgatandoId,
  onResgatarMissao,
}: {
  gamificacao: EstadoGamificacao;
  resgatandoId: string | null;
  onResgatarMissao: (missaoId: string) => void;
}) {
  const [filtro, setFiltro] = useState<FiltroMissao>("todas");

  const missoesFiltradas = gamificacao.missoes.filter((m) => {
    if (filtro === "todas") return true;
    if (filtro === "diaria")
      return m.categoria === "diaria" || m.categoria === "exploracao";
    if (filtro === "jornada") return m.categoria === "jornada";
    return m.categoria === "especial" || m.categoria === "loja";
  });

  const desbloqueadas = gamificacao.conquistas.filter((c) => c.desbloqueada).length;
  const { nivel } = gamificacao;

  return (
    <div className="zl-section-stack">
      {/* Cabeçalho + Progresso */}
      <Card
        tone="hero"
        brackets
        eyebrow={`PATENTE NV.${pad2(nivel.nivel)} · PROGRESSÃO`}
        title="Missões do agente."
        titleAs="h1"
        subtitle="Conclua etapas de investigação para acumular XP e subir de patente."
      >
        <XPMeter
          level={nivel.nivel}
          rank={nivel.titulo}
          xp={nivel.xpTotal}
          nextXp={nivel.xpProximoNivel ?? nivel.xpTotal}
          nextRank={nivel.proximoTitulo ?? undefined}
        />
      </Card>

      {/* Filtros */}
      <div className="zl-chips" role="tablist" aria-label="Filtrar missões">
        {(
          [
            { id: "todas", rotulo: "Todas" },
            { id: "diaria", rotulo: "Diárias" },
            { id: "jornada", rotulo: "Jornada" },
            { id: "especial", rotulo: "Especiais" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={filtro === tab.id}
            onClick={() => setFiltro(tab.id)}
            className="zl-chip"
            data-active={filtro === tab.id}
          >
            {tab.rotulo}
          </button>
        ))}
      </div>

      {/* Lista de Missões */}
      <Card
        eyebrow={`LISTA · ${pad2(missoesFiltradas.length)} MISSÕES`}
        title="Objetivos"
      >
        <div className="zl-stack" style={{ gap: "var(--space-2)" }}>
          {missoesFiltradas.map((m) => {
            const podeResgatar = m.concluida && !m.resgatada;
            return (
              <div
                key={m.id}
                className="zl-stack"
                style={{ gap: "var(--space-2)" }}
              >
                <MissionItem
                  title={m.titulo}
                  xp={m.recompensaXp}
                  progress={m.progresso}
                  total={m.meta}
                  status={m.resgatada ? "done" : "active"}
                  onClick={
                    podeResgatar ? () => onResgatarMissao(m.id) : undefined
                  }
                />
                {podeResgatar ? (
                  <div
                    className="zl-row-between"
                    style={{
                      padding: "8px 12px",
                      borderRadius: "var(--radius-sm)",
                      background: "var(--signal-soft)",
                      border: "1px solid var(--signal-ink)",
                    }}
                  >
                    <span className="small" style={{ color: "var(--signal-ink)" }}>
                      {m.descricao}
                    </span>
                    <Button
                      variant="primary"
                      size="sm"
                      disabled={resgatandoId === m.id}
                      onClick={() => onResgatarMissao(m.id)}
                    >
                      {resgatandoId === m.id ? "Resgatando..." : "Resgatar XP"}
                    </Button>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </Card>

      {/* Conquistas */}
      <Card
        eyebrow={`INSÍGNIAS · ${pad2(desbloqueadas)}/${pad2(gamificacao.conquistas.length)}`}
        title="Conquistas"
        aside={
          <Tag tone="signal" icon="patente">
            {desbloqueadas}/{gamificacao.conquistas.length}
          </Tag>
        }
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(150px, 1fr))",
            gap: "var(--space-2)",
          }}
        >
          {gamificacao.conquistas.map((c) => {
            const iconName = ICONE_CONQUISTA[c.icone] ?? "patente";
            return (
              <div
                key={c.id}
                style={{
                  padding: "var(--space-3)",
                  borderRadius: "var(--radius-sm)",
                  background: "var(--surface-2)",
                  border: c.desbloqueada
                    ? "1px solid var(--line-strong)"
                    : "1px dashed var(--line)",
                  opacity: c.desbloqueada ? 1 : 0.6,
                  display: "grid",
                  gap: "var(--space-2)",
                }}
              >
                <div className="zl-row-between">
                  <span
                    style={{
                      width: 32,
                      height: 32,
                      borderRadius: "var(--radius-sm)",
                      background: c.desbloqueada
                        ? "var(--signal-soft)"
                        : "var(--surface-3)",
                      color: c.desbloqueada
                        ? "var(--signal-ink)"
                        : "var(--ink-faint)",
                      display: "grid",
                      placeItems: "center",
                    }}
                  >
                    <Icon
                      name={c.desbloqueada ? iconName : "cadeado"}
                      size={16}
                    />
                  </span>
                  <span className="eyebrow zl-faint">{c.raridade}</span>
                </div>
                <div>
                  <div className="body-strong">{c.titulo}</div>
                  <div className="small zl-muted" style={{ marginTop: 2 }}>
                    {c.descricao}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Histórico de XP */}
      <Card eyebrow="REGISTRO CRONOLÓGICO" title="Histórico de XP">
        {gamificacao.historicoXp.length === 0 ? (
          <p className="small zl-faint" style={{ margin: 0 }}>
            Nenhum registro de XP ainda.
          </p>
        ) : (
          <div className="zl-stack" style={{ gap: 0 }}>
            {gamificacao.historicoXp.map((ev, idx) => (
              <div
                key={ev.id}
                className="zl-row-between"
                style={{
                  padding: "10px 0",
                  borderTop: idx > 0 ? "1px solid var(--line)" : "none",
                }}
              >
                <div style={{ minWidth: 0 }}>
                  <div className="body-strong">{ev.titulo}</div>
                  <div className="data zl-faint">
                    {DATA_CURTA.format(new Date(ev.criadoEm))}
                  </div>
                </div>
                <span
                  className="data"
                  style={{ color: "var(--signal-ink)", flexShrink: 0 }}
                >
                  +{fmtBR(ev.xp)} XP
                </span>
              </div>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}
