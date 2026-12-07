"use client";

import { useState } from "react";
import {
  Award,
  Bell,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Compass,
  Crown,
  Flame,
  History,
  KeyRound,
  Layers,
  Lock,
  LogOut,
  Shield,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { NIVEIS, type EstadoGamificacao } from "@/lib/gamificacao-tipos";
import type { AbaAtiva } from "./AbaInicio";

const ICONE_CONQUISTA = {
  sparkles: Sparkles,
  compass: Compass,
  flame: Flame,
  calendar: Calendar,
  layers: Layers,
  award: Award,
  crown: Crown,
} as const;

function formatarTelefone(digitos: string): string {
  const d = (digitos ?? "").replace(/\D/g, "");
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 3)} ${d.slice(3, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return d;
}

export default function AbaPerfil({
  nome,
  inicial,
  telefoneConta,
  emailConta,
  codigoAcesso,
  criadoEmTexto,
  completo,
  demo,
  gamificacao,
  onNavegar,
}: {
  nome: string;
  inicial: string;
  telefoneConta: string;
  emailConta: string;
  codigoAcesso: string;
  criadoEmTexto: string;
  completo: boolean;
  demo?: boolean;
  gamificacao: EstadoGamificacao;
  onNavegar: (aba: AbaAtiva) => void;
}) {
  const [secaoAberta, setSecaoAberta] = useState<
    "niveis" | "automacao" | "acesso" | null
  >("automacao");

  const { nivel } = gamificacao;
  const pct = Math.round(nivel.progresso * 100);

  return (
    <div className="space-y-5">
      {/* Perfil Header */}
      <section className="rounded-3xl border border-base-line bg-base-raise p-5">
        <div className="flex items-center gap-4">
          <div className="relative flex-shrink-0">
            <div className="flex h-16 w-16 items-center justify-center rounded-full border-2 border-zap bg-base-card text-[22px] font-extrabold text-zap shadow-[0_0_20px_rgba(184,255,0,0.22)]">
              {inicial}
            </div>
            <span className="absolute -bottom-1 -right-1 rounded-full bg-zap px-2 py-0.5 font-mono text-[10px] font-extrabold text-base">
              Nv.{nivel.nivel}
            </span>
          </div>

          <div className="min-w-0 flex-1">
            <h1 className="truncate text-[19px] font-extrabold text-texto">
              {nome || nivel.titulo}
            </h1>
            <p className="mt-0.5 flex items-center gap-1.5 text-[12.5px] text-texto-mute">
              <span className="inline-block h-1.5 w-1.5 rounded-full bg-zap" />
              {nivel.titulo} ·{" "}
              <span className="font-mono font-bold text-texto">
                {nivel.xpTotal.toLocaleString("pt-BR")} XP
              </span>
            </p>
          </div>
        </div>

        <div className="mt-4">
          <div className="h-2 overflow-hidden rounded-full bg-base-panel">
            <div
              className="h-full rounded-full bg-zap transition-all duration-500"
              style={{ width: `${Math.max(4, pct)}%` }}
            />
          </div>
          <div className="mt-1.5 flex justify-between font-mono text-[11px] text-texto-dim">
            <span>{nivel.xpTotal.toLocaleString("pt-BR")} XP</span>
            <span>
              {nivel.xpProximoNivel
                ? `${nivel.xpProximoNivel.toLocaleString("pt-BR")} XP`
                : "Máximo"}
            </span>
          </div>
        </div>
      </section>

      {/* Linha de Conquistas */}
      <section>
        <div className="mb-2.5 flex items-center justify-between">
          <h2 className="text-[15px] font-bold text-texto">Conquistas</h2>
          <button
            type="button"
            onClick={() => onNavegar("missoes")}
            className="text-[12px] font-semibold text-zap hover:underline"
          >
            Ver todas →
          </button>
        </div>

        <div className="grid grid-cols-4 gap-2">
          {gamificacao.conquistas.slice(0, 4).map((c) => {
            const Icone = ICONE_CONQUISTA[c.icone];
            return (
              <button
                key={c.id}
                type="button"
                onClick={() => onNavegar("missoes")}
                className={`flex flex-col items-center rounded-2xl border px-2 py-3 text-center transition ${
                  c.desbloqueada
                    ? "border-zap/35 bg-base-raise"
                    : "border-base-line bg-base-raise/50 opacity-50"
                }`}
              >
                <span
                  className={`flex h-10 w-10 items-center justify-center rounded-xl border ${
                    c.desbloqueada
                      ? "border-zap/40 bg-zap/15 text-zap"
                      : "border-base-line bg-base-panel text-texto-dim"
                  }`}
                >
                  {c.desbloqueada ? (
                    <Icone className="h-5 w-5" />
                  ) : (
                    <Lock className="h-4 w-4" />
                  )}
                </span>
                <span className="mt-2 line-clamp-2 text-[10.5px] font-semibold leading-tight text-texto-mute">
                  {c.titulo}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      {/* Menu em lista limpa (igual à referência) */}
      <section className="overflow-hidden rounded-2xl border border-base-line bg-base-raise divide-y divide-base-line">
        <button
          type="button"
          onClick={() =>
            setSecaoAberta((s) => (s === "niveis" ? null : "niveis"))
          }
          className="flex w-full items-center justify-between px-4 py-3.5 text-left transition hover:bg-base-card"
        >
          <span className="flex items-center gap-3 text-[13.5px] font-semibold text-texto">
            <History className="h-4 w-4 text-zap" />
            Evolução de Níveis
          </span>
          <ChevronRight
            className={`h-4 w-4 text-texto-dim transition-transform ${
              secaoAberta === "niveis" ? "rotate-90" : ""
            }`}
          />
        </button>

        {secaoAberta === "niveis" ? (
          <div className="space-y-1.5 bg-base-card/60 px-4 py-3">
            {NIVEIS.map((n) => {
              const alcancado = nivel.nivel >= n.nivel;
              return (
                <div
                  key={n.nivel}
                  className="flex items-center justify-between text-[12px]"
                >
                  <span
                    className={`flex items-center gap-2 ${
                      alcancado ? "font-semibold text-texto" : "text-texto-dim"
                    }`}
                  >
                    {alcancado ? (
                      <CheckCircle2 className="h-3.5 w-3.5 text-zap" />
                    ) : (
                      <Lock className="h-3 w-3 text-texto-dim" />
                    )}
                    Nível {n.nivel} — {n.titulo}
                  </span>
                  <span className="font-mono text-[11px] text-texto-dim">
                    {n.minXp} XP
                  </span>
                </div>
              );
            })}
          </div>
        ) : null}

        <button
          type="button"
          onClick={() => onNavegar("loja")}
          className="flex w-full items-center justify-between px-4 py-3.5 text-left transition hover:bg-base-card"
        >
          <span className="flex items-center gap-3 text-[13.5px] font-semibold text-texto">
            <ShoppingBag className="h-4 w-4 text-zap" />
            Minhas Compras e Módulos
          </span>
          <ChevronRight className="h-4 w-4 text-texto-dim" />
        </button>

        <button
          type="button"
          onClick={() =>
            setSecaoAberta((s) => (s === "automacao" ? null : "automacao"))
          }
          className="flex w-full items-center justify-between px-4 py-3.5 text-left transition hover:bg-base-card"
        >
          <span className="flex items-center gap-3 text-[13.5px] font-semibold text-texto">
            <Shield className="h-4 w-4 text-zap" />
            Regras de Liberação Ativas
          </span>
          <ChevronRight
            className={`h-4 w-4 text-texto-dim transition-transform ${
              secaoAberta === "automacao" ? "rotate-90" : ""
            }`}
          />
        </button>

        {secaoAberta === "automacao" ? (
          <div className="space-y-2 bg-base-card/60 px-4 py-3 text-[12px]">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-texto-mute">
                <Lock className="h-3.5 w-3.5 text-zap" />
                Liberação progressiva (7 dias)
              </span>
              <span className="rounded-full bg-zap/15 px-2 py-0.5 text-[10px] font-bold text-zap">
                {completo ? "Concluída" : "Ativa"}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-texto-mute">
                <Bell className="h-3.5 w-3.5 text-zap" />
                Notificações de progresso
              </span>
              <span className="rounded-full bg-zap/15 px-2 py-0.5 text-[10px] font-bold text-zap">
                Ativo
              </span>
            </div>
          </div>
        ) : null}

        <button
          type="button"
          onClick={() =>
            setSecaoAberta((s) => (s === "acesso" ? null : "acesso"))
          }
          className="flex w-full items-center justify-between px-4 py-3.5 text-left transition hover:bg-base-card"
        >
          <span className="flex items-center gap-3 text-[13.5px] font-semibold text-texto">
            <KeyRound className="h-4 w-4 text-zap" />
            Credenciais da Conta
          </span>
          <ChevronRight
            className={`h-4 w-4 text-texto-dim transition-transform ${
              secaoAberta === "acesso" ? "rotate-90" : ""
            }`}
          />
        </button>

        {secaoAberta === "acesso" ? (
          <dl className="space-y-2 bg-base-card/60 px-4 py-3 text-[12px]">
            {telefoneConta ? (
              <div className="flex justify-between">
                <dt className="text-texto-dim">Telefone</dt>
                <dd className="font-mono font-semibold text-texto">
                  {formatarTelefone(telefoneConta)}
                </dd>
              </div>
            ) : null}
            {codigoAcesso ? (
              <div className="flex justify-between">
                <dt className="text-texto-dim">Código (4 dígitos)</dt>
                <dd className="font-mono font-bold tracking-[0.25em] text-zap">
                  {codigoAcesso}
                </dd>
              </div>
            ) : null}
            {emailConta ? (
              <div className="flex justify-between">
                <dt className="text-texto-dim">E-mail</dt>
                <dd className="truncate text-texto-mute">{emailConta}</dd>
              </div>
            ) : null}
            <div className="flex justify-between">
              <dt className="text-texto-dim">Abertura</dt>
              <dd className="text-texto-mute">{criadoEmTexto}</dd>
            </div>
          </dl>
        ) : null}

        {!demo ? (
          <form action="/api/sair" method="post">
            <button
              type="submit"
              className="flex w-full items-center gap-3 px-4 py-3.5 text-left text-[13.5px] font-semibold text-red-300 transition hover:bg-red-500/10"
            >
              <LogOut className="h-4 w-4" />
              Sair da Conta
            </button>
          </form>
        ) : null}
      </section>
    </div>
  );
}
