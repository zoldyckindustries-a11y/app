"use client";

import { useState } from "react";
import {
  ArrowRight,
  BarChart3,
  Bell,
  Check,
  CheckCircle2,
  ChevronDown,
  Crown,
  FileSearch,
  Flame,
  HardDriveDownload,
  Infinity as InfinityIcon,
  Instagram,
  Lock,
  MapPin,
  ShoppingBag,
  Sparkles,
  Target,
  Trophy,
} from "lucide-react";
import type { AdicionalParaPainel } from "@/lib/adicionais";
import type { DiaJornada, EstadoGamificacao } from "@/lib/gamificacao-tipos";
import type { Liberacao } from "@/lib/liberacao";
import Contagem from "./Contagem";

export type AbaAtiva = "inicio" | "relatorio" | "missoes" | "loja" | "perfil";

export default function AbaInicio({
  nome,
  inicial,
  alvoTelefoneFormatado,
  liberacao,
  quandoLibera,
  jornada,
  gamificacao,
  adicionais,
  onNavegar,
  onAbrirProduto,
  onAbrirAntecipacao,
}: {
  nome: string;
  inicial: string;
  alvoTelefoneFormatado: string;
  liberacao: Liberacao;
  quandoLibera: string;
  jornada: { diaAtual: number; dias: DiaJornada[] };
  gamificacao: EstadoGamificacao;
  adicionais: AdicionalParaPainel[];
  onNavegar: (aba: AbaAtiva) => void;
  onAbrirProduto: (codigo: string) => void;
  onAbrirAntecipacao: () => void;
}) {
  const [mostrarDetalhesJornada, setMostrarDetalhesJornada] = useState(false);

  const { nivel } = gamificacao;
  const pctNivel = Math.round(nivel.progresso * 100);
  const xpFaltante = nivel.xpProximoNivel
    ? Math.max(0, nivel.xpProximoNivel - nivel.xpTotal)
    : 0;
  const ofertaVitalicio = adicionais.find(
    (a) => a.codigo === "PPPBFORB" && !a.adquirido
  );
  const bloqueados = adicionais.filter((a) => !a.adquirido);
  const adquiridosCount = adicionais.filter((a) => a.adquirido).length;
  const missoesProntas = gamificacao.missoes.filter(
    (m) => m.concluida && !m.resgatada
  ).length;

  const ICONE_ADICIONAL = {
    vitalicio: { Icone: InfinityIcon, cor: "text-zap", fundo: "bg-zap/15" },
    gps: { Icone: MapPin, cor: "text-emerald-400", fundo: "bg-emerald-500/15" },
    insta: { Icone: Instagram, cor: "text-pink-400", fundo: "bg-pink-500/15" },
    backup: { Icone: HardDriveDownload, cor: "text-zap", fundo: "bg-zap/15" },
    tinder: { Icone: Flame, cor: "text-rose-400", fundo: "bg-rose-500/15" },
    escudo: { Icone: CheckCircle2, cor: "text-sky-400", fundo: "bg-sky-500/15" },
  } as const;

  // Anel SVG circular
  const raio = 32;
  const circunferencia = 2 * Math.PI * raio;
  const dashOffset = circunferencia - (pctNivel / 100) * circunferencia;

  return (
    <div className="space-y-5">
      {/* Cabeçalho do usuário */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 items-center gap-3">
          <button
            type="button"
            onClick={() => onNavegar("perfil")}
            className="flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-full border-2 border-zap bg-base-raise text-[16px] font-bold text-zap shadow-[0_0_16px_rgba(184,255,0,0.2)] transition hover:scale-105"
          >
            {inicial}
          </button>
          <div className="min-w-0">
            <h1 className="truncate text-[17px] font-bold leading-tight text-texto">
              Olá, {nome || nivel.titulo}
            </h1>
            <p className="mt-0.5 flex items-center gap-1.5 text-[12px] text-texto-mute">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-zap" />
              Nível {nivel.nivel} ·{" "}
              <span className="font-mono font-semibold text-texto">
                {nivel.xpTotal.toLocaleString("pt-BR")} XP
              </span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => onNavegar("missoes")}
          aria-label="Notificações e missões"
          className="relative flex h-10 w-10 items-center justify-center rounded-full border border-base-line bg-base-raise text-texto-mute transition hover:border-zap/40 hover:text-texto"
        >
          <Bell className="h-4.5 w-4.5" />
          {missoesProntas > 0 ? (
            <span className="absolute right-2.5 top-2.5 h-2 w-2 rounded-full bg-zap" />
          ) : null}
        </button>
      </div>

      {/* Hero Banner ("Sua jornada continua!") */}
      <section className="hero-glow relative overflow-hidden rounded-3xl border border-zap/25 p-5">
        <div className="relative z-10 max-w-[68%]">
          <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-zap/15 text-zap">
            <Crown className="h-4 w-4" />
          </span>
          <h2 className="mt-2.5 text-[20px] font-extrabold leading-tight tracking-tight text-texto">
            Sua jornada continua!
          </h2>
          <p className="mt-1.5 text-[12px] leading-relaxed text-texto-mute">
            Complete missões, acumule XP e desbloqueie novos recursos para o alvo{" "}
            <span className="font-mono text-texto">{alvoTelefoneFormatado}</span>.
          </p>
          <div className="mt-4 flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => onNavegar("relatorio")}
              className="inline-flex items-center gap-1.5 rounded-full bg-zap px-4 py-2 text-[12.5px] font-bold text-base shadow-[0_0_20px_rgba(184,255,0,0.28)] transition hover:bg-zap-dark"
            >
              Explorar Prévia
              <ArrowRight className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onNavegar("missoes")}
              className="inline-flex items-center gap-1.5 rounded-full border border-zap/35 bg-base-raise/80 px-3.5 py-2 text-[12px] font-bold text-zap transition hover:bg-zap/15"
            >
              Ver Missões
            </button>
          </div>
        </div>

        <div
          aria-hidden
          className="pointer-events-none absolute -right-2 bottom-2 top-2 flex items-center justify-center opacity-90"
        >
          <div className="relative flex h-28 w-28 items-center justify-center rounded-full bg-zap/10 blur-[1px]">
            <Trophy className="h-16 w-16 text-zap drop-shadow-[0_0_18px_rgba(184,255,0,0.55)]" />
          </div>
        </div>
      </section>

      {/* Jornada de 7 dias (Horizontal) */}
      <section className="rounded-3xl border border-base-line bg-base-raise p-4">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <h2 className="text-[15px] font-bold text-texto">Jornada de 7 dias</h2>
            {!liberacao.completo ? (
              <button
                type="button"
                onClick={onAbrirAntecipacao}
                className="rounded-full border border-zap/35 bg-zap/10 px-2.5 py-0.5 text-[10.5px] font-bold text-zap transition hover:bg-zap hover:text-base"
              >
                Antecipar
              </button>
            ) : null}
          </div>
          <button
            type="button"
            onClick={() => setMostrarDetalhesJornada((v) => !v)}
            className="inline-flex items-center gap-1 text-[12px] font-semibold text-zap hover:underline"
          >
            {mostrarDetalhesJornada ? "Recolher" : "Ver todos"}
            <ChevronDown
              className={`h-3.5 w-3.5 transition-transform ${
                mostrarDetalhesJornada ? "rotate-180" : ""
              }`}
            />
          </button>
        </div>

        {/* Linha horizontal dos 7 dias */}
        <div className="relative mt-4 flex items-center justify-between gap-1">
          <span
            aria-hidden
            className="absolute left-4 right-4 top-4 h-[2px] bg-base-panel"
          />
          {jornada.dias.map((d) => {
            const concluido = d.status === "concluido";
            const disponivel = d.status === "disponivel";
            const bloqueado = d.status === "bloqueado";
            return (
              <button
                key={d.dia}
                type="button"
                onClick={() => {
                  if (bloqueado || (!liberacao.completo && !concluido)) {
                    onAbrirAntecipacao();
                  } else {
                    setMostrarDetalhesJornada(true);
                  }
                }}
                title={
                  bloqueado
                    ? `Dia ${d.dia} bloqueado — toque para antecipar`
                    : `Dia ${d.dia}`
                }
                className="relative z-10 flex flex-col items-center gap-1.5 transition hover:scale-105"
              >
                <span
                  className={`flex h-8 w-8 items-center justify-center rounded-full border text-[12px] font-bold transition ${
                    concluido
                      ? "border-zap bg-zap text-base"
                      : disponivel
                        ? "border-2 border-zap bg-base-raise text-zap shadow-[0_0_14px_rgba(184,255,0,0.4)]"
                        : "border-base-line bg-base-card text-texto-dim hover:border-zap/45 hover:text-zap"
                  }`}
                >
                  {concluido ? <Check className="h-4 w-4 stroke-[2.5]" /> : d.dia}
                </span>
                <span
                  className={`text-[10.5px] font-medium ${
                    disponivel || concluido ? "text-texto" : "text-texto-dim"
                  }`}
                >
                  {d.dia}
                </span>
              </button>
            );
          })}
        </div>

        {mostrarDetalhesJornada ? (
          <div className="mt-4 space-y-3 border-t border-base-line pt-4">
            {!liberacao.completo ? (
              <button
                type="button"
                onClick={onAbrirAntecipacao}
                className="block w-full text-left transition hover:opacity-90"
              >
                <Contagem liberaEm={liberacao.liberaEm} />
                <p className="mt-2 text-center text-[11px] text-texto-dim">
                  Liberação completa em{" "}
                  <span className="font-medium text-texto-mute">{quandoLibera}</span>{" "}
                  · <span className="font-semibold text-zap underline">Antecipar agora</span>
                </p>
              </button>
            ) : null}

            <ol className="space-y-2">
              {jornada.dias.map((d) => {
                const atual = d.status === "disponivel";
                const concluido = d.status === "concluido";
                const bloqueado = d.status === "bloqueado";
                return (
                  <li
                    key={d.dia}
                    onClick={() => {
                      if (bloqueado) onAbrirAntecipacao();
                    }}
                    className={`rounded-xl border px-3 py-2.5 ${
                      atual
                        ? "border-zap/45 bg-zap/[0.08]"
                        : concluido
                          ? "border-base-line bg-base-card"
                          : "cursor-pointer border-base-line/60 bg-base-card/40 opacity-75 transition hover:border-zap/40 hover:opacity-100"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="flex items-center gap-2 text-[12.5px] font-bold text-texto">
                        {concluido ? (
                          <CheckCircle2 className="h-4 w-4 text-zap" />
                        ) : atual ? (
                          <Sparkles className="h-4 w-4 text-zap" />
                        ) : (
                          <Lock className="h-3.5 w-3.5 text-texto-dim" />
                        )}
                        DIA {d.dia} — {d.titulo}
                      </span>
                      <span className="font-mono text-[10.5px] text-zap">
                        {bloqueado ? "Antecipar →" : `+${d.recompensaXp} XP`}
                      </span>
                    </div>
                    <p className="mt-1 pl-6 text-[11.5px] text-texto-mute">
                      {d.entrega}
                    </p>
                  </li>
                );
              })}
            </ol>

            {!liberacao.completo && ofertaVitalicio ? (
              <div className="flex items-center justify-between gap-3 rounded-xl border border-zap/30 bg-zap/10 p-3">
                <div>
                  <p className="text-[12px] font-bold text-texto">
                    Antecipar liberação completa
                  </p>
                  <p className="text-[11px] text-texto-mute">
                    Libere os 7 dias agora + Acesso Vitalício.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={onAbrirAntecipacao}
                  className="flex-shrink-0 rounded-full bg-zap px-3 py-1.5 text-[11.5px] font-bold text-base"
                >
                  Antecipar
                </button>
              </div>
            ) : null}
          </div>
        ) : null}
      </section>

      {/* Acesso Rápido (4 colunas) */}
      <section>
        <h2 className="mb-2.5 text-[15px] font-bold text-texto">Acesso Rápido</h2>
        <div className="grid grid-cols-4 gap-2.5">
          {[
            { id: "relatorio" as const, rotulo: "Relatório", Icone: BarChart3 },
            { id: "loja" as const, rotulo: "Produtos", Icone: FileSearch },
            { id: "missoes" as const, rotulo: "Missões", Icone: Trophy },
            { id: "loja" as const, rotulo: "Loja", Icone: ShoppingBag },
          ].map((item, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => onNavegar(item.id)}
              className="flex flex-col items-center justify-center rounded-2xl border border-base-line bg-base-raise px-2 py-3.5 transition hover:border-zap/40"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-base-card text-zap">
                <item.Icone className="h-5 w-5" />
              </span>
              <span className="mt-2 text-[11.5px] font-semibold text-texto-mute">
                {item.rotulo}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Módulos Adicionais (Upsells para desbloqueio) */}
      {bloqueados.length > 0 ? (
        <section className="space-y-3">
          <div className="flex items-end justify-between gap-2">
            <div>
              <p className="text-[10.5px] font-semibold uppercase tracking-wider text-zap">
                Expanda seu acesso · {adquiridosCount}/{adicionais.length} liberados
              </p>
              <h2 className="text-[16px] font-bold text-texto">
                Desbloqueie novos módulos
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavegar("loja")}
              className="flex-shrink-0 text-[12px] font-semibold text-zap hover:underline"
            >
              Ver loja →
            </button>
          </div>

          <div className="space-y-2.5">
            {bloqueados.map((item) => {
              const estilo = ICONE_ADICIONAL[item.icone];
              const Icone = estilo.Icone;
              const ehVitalicio = item.codigo === "PPPBFORB";
              return (
                <article
                  key={item.codigo}
                  className={`flex items-center gap-3 rounded-2xl border p-3.5 transition ${
                    ehVitalicio
                      ? "hero-glow border-zap/40"
                      : "border-base-line bg-base-raise hover:border-zap/35"
                  }`}
                >
                  <span
                    className={`flex h-11 w-11 flex-shrink-0 items-center justify-center rounded-xl ${estilo.fundo} ${estilo.cor}`}
                  >
                    <Icone className="h-5 w-5" />
                  </span>

                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <h3 className="truncate text-[13.5px] font-bold text-texto">
                        {item.titulo.split("|")[0].trim()}
                      </h3>
                      <span className="rounded-full bg-zap/15 px-2 py-0.5 text-[9.5px] font-bold uppercase tracking-wide text-zap">
                        {item.destaque}
                      </span>
                    </div>
                    <p className="mt-0.5 truncate text-[11.5px] text-texto-mute">
                      {item.subtitulo}
                    </p>
                    <p className="mt-0.5 font-mono text-[10.5px] text-texto-dim">
                      {item.preco ? `${item.preco} · ` : ""}Ativação imediata ·{" "}
                      <span className="text-zap">+35 XP</span>
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onAbrirProduto(item.codigo)}
                    className="inline-flex flex-shrink-0 items-center gap-1 rounded-full bg-zap px-3.5 py-2 text-[11.5px] font-bold text-base shadow-[0_0_16px_rgba(184,255,0,0.22)] transition hover:bg-zap-dark"
                  >
                    Liberar
                    <ArrowRight className="h-3 w-3" />
                  </button>
                </article>
              );
            })}
          </div>
        </section>
      ) : null}

      {/* Seu Progresso (Circular Ring) */}
      <section className="rounded-3xl border border-base-line bg-base-raise p-4">
        <h2 className="text-[15px] font-bold text-texto">Seu Progresso</h2>
        <div className="mt-3 flex items-center gap-4">
          <div className="relative flex h-20 w-20 flex-shrink-0 items-center justify-center">
            <svg className="h-20 w-20 -rotate-90" viewBox="0 0 80 80">
              <circle
                cx="40"
                cy="40"
                r={raio}
                fill="none"
                stroke="currentColor"
                strokeWidth="7"
                className="text-base-panel"
              />
              <circle
                cx="40"
                cy="40"
                r={raio}
                fill="none"
                stroke="currentColor"
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={circunferencia}
                strokeDashoffset={dashOffset}
                className="text-zap transition-all duration-700"
              />
            </svg>
            <span className="absolute font-mono text-[16px] font-extrabold text-texto">
              {pctNivel}%
            </span>
          </div>

          <div className="min-w-0 flex-1">
            <p className="text-[11.5px] text-texto-mute">
              {nivel.proximoTitulo ? "Próximo Nível" : "Nível máximo atingido"}
            </p>
            <p className="mt-0.5 text-[18px] font-bold leading-tight text-texto">
              {nivel.proximoTitulo ?? nivel.titulo}
            </p>
            <p className="mt-1 flex items-center gap-1.5 font-mono text-[12px] font-bold text-zap">
              <Target className="h-3.5 w-3.5" />
              {nivel.proximoTitulo
                ? `Faltam ${xpFaltante.toLocaleString("pt-BR")} XP`
                : `${nivel.xpTotal.toLocaleString("pt-BR")} XP totais`}
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
