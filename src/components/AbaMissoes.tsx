"use client";

import { useState } from "react";
import {
  Award,
  Calendar,
  Check,
  ChevronRight,
  Compass,
  Crown,
  Flame,
  Gift,
  History,
  Layers,
  Lock,
  Sparkles,
  Target,
} from "lucide-react";
import type { EstadoGamificacao } from "@/lib/gamificacao-tipos";

const ICONE_CONQUISTA = {
  sparkles: Sparkles,
  compass: Compass,
  flame: Flame,
  calendar: Calendar,
  layers: Layers,
  award: Award,
  crown: Crown,
} as const;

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
    if (filtro === "diaria") return m.categoria === "diaria" || m.categoria === "exploracao";
    if (filtro === "jornada") return m.categoria === "jornada";
    return m.categoria === "especial" || m.categoria === "loja";
  });

  const desbloqueadas = gamificacao.conquistas.filter((c) => c.desbloqueada).length;

  return (
    <div className="space-y-5">
      {/* Cabeçalho */}
      <div>
        <h1 className="flex items-center gap-2 text-[22px] font-extrabold tracking-tight text-texto">
          <Target className="h-5 w-5 text-zap" />
          Missões
        </h1>
        <p className="mt-0.5 text-[12.5px] text-texto-mute">
          Complete desafios e ganhe XP!
        </p>
      </div>

      {/* Hero XP Banner */}
      <section className="hero-glow flex items-center gap-4 rounded-3xl border border-zap/25 p-4">
        <div className="flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl border-2 border-zap bg-zap/15 shadow-[0_0_20px_rgba(184,255,0,0.25)]">
          <span className="font-mono text-[18px] font-black tracking-tight text-zap">
            XP
          </span>
        </div>
        <div>
          <h2 className="text-[15px] font-bold leading-snug text-texto">
            Complete missões e evolua no ZapLens!
          </h2>
          <p className="mt-0.5 text-[12px] text-texto-mute">
            Cada etapa concluída aproxima você do nível Elite.
          </p>
        </div>
      </section>

      {/* Pills de filtro */}
      <div className="sem-barra flex gap-2 overflow-x-auto pb-0.5">
        {(
          [
            { id: "todas", rotulo: "Todas" },
            { id: "diaria", rotulo: "Diárias" },
            { id: "jornada", rotulo: "Jornada" },
            { id: "especial", rotulo: "Especiais" },
          ] as const
        ).map((tab) => {
          const ativa = filtro === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFiltro(tab.id)}
              className={`flex-shrink-0 rounded-full px-4 py-1.5 text-[12px] font-bold transition ${
                ativa
                  ? "bg-zap text-base"
                  : "border border-base-line bg-base-raise text-texto-mute hover:text-texto"
              }`}
            >
              {tab.rotulo}
            </button>
          );
        })}
      </div>

      {/* Lista de Missões */}
      <div className="space-y-2.5">
        {missoesFiltradas.map((m) => {
          const pct = Math.round((m.progresso / Math.max(1, m.meta)) * 100);
          const podeResgatar = m.concluida && !m.resgatada;

          return (
            <article
              key={m.id}
              className={`rounded-2xl border p-3.5 transition ${
                podeResgatar
                  ? "border-zap/45 bg-zap/[0.07]"
                  : "border-base-line bg-base-raise"
              }`}
            >
              <div className="flex items-center gap-3">
                <span
                  className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl ${
                    m.resgatada || podeResgatar
                      ? "bg-zap/15 text-zap"
                      : "bg-base-card text-texto-dim"
                  }`}
                >
                  {m.resgatada ? (
                    <Check className="h-5 w-5" />
                  ) : (
                    <Target className="h-5 w-5" />
                  )}
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="truncate text-[13.5px] font-bold text-texto">
                      {m.titulo}
                    </h3>
                    <span className="flex-shrink-0 font-mono text-[11.5px] font-bold text-zap">
                      +{m.recompensaXp} XP
                    </span>
                  </div>
                  <p className="mt-0.5 text-[11.5px] text-texto-mute">
                    {m.descricao}
                  </p>
                </div>

                {podeResgatar ? (
                  <button
                    type="button"
                    disabled={resgatandoId === m.id}
                    onClick={() => onResgatarMissao(m.id)}
                    className="flex-shrink-0 rounded-full bg-zap px-3 py-1.5 text-[11.5px] font-bold text-base transition hover:bg-zap-dark disabled:opacity-50"
                  >
                    {resgatandoId === m.id ? "..." : "Resgatar"}
                  </button>
                ) : m.resgatada ? (
                  <span className="flex h-7 w-7 flex-shrink-0 items-center justify-center rounded-full bg-zap text-base">
                    <Check className="h-4 w-4 stroke-[2.5]" />
                  </span>
                ) : (
                  <ChevronRight className="h-4 w-4 flex-shrink-0 text-texto-dim" />
                )}
              </div>

              <div className="mt-2.5 flex items-center gap-2.5 pl-[52px]">
                <div className="h-1.5 flex-1 overflow-hidden rounded-full bg-base-panel">
                  <div
                    className="h-full rounded-full bg-zap transition-all duration-500"
                    style={{ width: `${pct}%` }}
                  />
                </div>
                <span className="font-mono text-[10.5px] text-texto-dim">
                  {m.progresso}/{m.meta}
                </span>
              </div>
            </article>
          );
        })}
      </div>

      {/* Recompensas especiais */}
      <section className="rounded-2xl border border-alerta/30 bg-gradient-to-r from-alerta/10 via-base-raise to-base-raise p-4">
        <div className="flex items-center gap-3.5">
          <span className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl bg-alerta/15 text-alerta">
            <Gift className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <h3 className="text-[14px] font-bold text-texto">
              Recompensas especiais
            </h3>
            <p className="mt-0.5 text-[11.5px] text-texto-mute">
              Complete todas as missões da jornada para desbloquear badges raras.
            </p>
          </div>
          <span className="font-mono text-[12px] font-bold text-alerta">
            {desbloqueadas}/{gamificacao.conquistas.length}
          </span>
        </div>
      </section>

      {/* Conquistas */}
      <section className="space-y-3">
        <h2 className="text-[16px] font-bold text-texto">Conquistas</h2>
        <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
          {gamificacao.conquistas.map((c) => {
            const Icone = ICONE_CONQUISTA[c.icone];
            return (
              <div
                key={c.id}
                className={`rounded-2xl border p-3.5 transition ${
                  c.desbloqueada
                    ? "border-zap/35 bg-base-raise"
                    : "border-base-line bg-base-raise/50 opacity-55"
                }`}
              >
                <div className="flex items-center justify-between">
                  <span
                    className={`flex h-9 w-9 items-center justify-center rounded-xl border ${
                      c.desbloqueada
                        ? "border-zap/40 bg-zap/15 text-zap"
                        : "border-base-line bg-base-panel text-texto-dim"
                    }`}
                  >
                    {c.desbloqueada ? (
                      <Icone className="h-4.5 w-4.5" />
                    ) : (
                      <Lock className="h-4 w-4" />
                    )}
                  </span>
                  <span className="text-[9.5px] font-semibold uppercase tracking-wider text-texto-dim">
                    {c.raridade}
                  </span>
                </div>
                <p className="mt-2.5 text-[13px] font-bold text-texto">
                  {c.titulo}
                </p>
                <p className="mt-0.5 text-[11px] leading-snug text-texto-mute">
                  {c.descricao}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Histórico de XP */}
      <section className="rounded-2xl border border-base-line bg-base-raise p-4">
        <h2 className="flex items-center gap-2 text-[14.5px] font-bold text-texto">
          <History className="h-4 w-4 text-zap" />
          Histórico de XP
        </h2>
        <ul className="mt-3 divide-y divide-base-line">
          {gamificacao.historicoXp.length === 0 ? (
            <li className="py-3 text-[12px] text-texto-dim">
              Nenhum registro de XP ainda.
            </li>
          ) : (
            gamificacao.historicoXp.map((ev) => (
              <li
                key={ev.id}
                className="flex items-center justify-between gap-3 py-2.5 text-[12px]"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-texto">{ev.titulo}</p>
                  <p className="text-[10.5px] text-texto-dim">
                    {DATA_CURTA.format(new Date(ev.criadoEm))}
                  </p>
                </div>
                <span className="flex-shrink-0 font-mono font-bold text-zap">
                  +{ev.xp} XP
                </span>
              </li>
            ))
          )}
        </ul>
      </section>
    </div>
  );
}
