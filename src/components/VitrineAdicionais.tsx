"use client";

import {
  ArrowUpRight,
  CheckCircle2,
  Flame,
  HardDriveDownload,
  Infinity as InfinityIcon,
  Instagram,
  LockOpen,
  MapPin,
  MonitorSmartphone,
} from "lucide-react";
import type { AdicionalParaPainel } from "@/lib/adicionais";

const ESTILO_ICONE = {
  vitalicio: {
    Icone: InfinityIcon,
    cor: "text-zap",
    fundo: "bg-zap/15",
    borda: "border-zap/30",
    badge: "bg-zap/15 text-zap",
  },
  gps: {
    Icone: MapPin,
    cor: "text-purple-400",
    fundo: "bg-purple-500/15",
    borda: "border-purple-500/30",
    badge: "bg-purple-500/15 text-purple-300",
  },
  insta: {
    Icone: Instagram,
    cor: "text-pink-400",
    fundo: "bg-pink-500/15",
    borda: "border-pink-500/30",
    badge: "bg-pink-500/15 text-pink-300",
  },
  backup: {
    Icone: HardDriveDownload,
    cor: "text-alerta",
    fundo: "bg-alerta/15",
    borda: "border-alerta/30",
    badge: "bg-alerta/15 text-alerta",
  },
  tinder: {
    Icone: Flame,
    cor: "text-rose-400",
    fundo: "bg-rose-500/15",
    borda: "border-rose-500/30",
    badge: "bg-rose-500/15 text-rose-300",
  },
  escudo: {
    Icone: LockOpen,
    cor: "text-sky-400",
    fundo: "bg-sky-500/15",
    borda: "border-sky-500/30",
    badge: "bg-sky-500/15 text-sky-300",
  },
  tela: {
    Icone: MonitorSmartphone,
    cor: "text-cyan-400",
    fundo: "bg-cyan-500/15",
    borda: "border-cyan-500/30",
    badge: "bg-cyan-500/15 text-cyan-300",
  },
} as const;

function montarUrlCheckout(
  baseUrl: string,
  fallbackUrl: string,
  telefone: string,
  email: string
): string {
  const destino = baseUrl || fallbackUrl;
  try {
    const u = new URL(destino);
    if (telefone && !u.searchParams.has("phone")) u.searchParams.set("phone", telefone);
    if (email && !u.searchParams.has("email")) u.searchParams.set("email", email);
    return u.toString();
  } catch {
    return destino;
  }
}

export default function VitrineAdicionais({
  itens,
  fallbackUrl,
  telefone,
  email,
}: {
  itens: AdicionalParaPainel[];
  fallbackUrl: string;
  telefone: string;
  email: string;
}) {
  const disponiveis = itens.filter((i) => !i.adquirido);
  if (disponiveis.length === 0) return null;

  return (
    <section
      id="adicionais"
      className="mt-6 scroll-mt-20 rounded-2xl border border-base-line bg-base-raise p-4 print:hidden"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-[10.5px] font-semibold uppercase tracking-wider text-zap">
            Expansão do dossiê
          </p>
          <h2 className="mt-0.5 text-[17px] font-bold tracking-tight text-texto">
            Módulos adicionais disponíveis
          </h2>
          <p className="mt-1 text-[12px] leading-relaxed text-texto-dim">
            Desbloqueie ferramentas extras para aprofundar a investigação neste mesmo número.
          </p>
        </div>
        <LockOpen className="mt-0.5 h-5 w-5 flex-shrink-0 text-zap" />
      </div>

      <div className="mt-4 space-y-3">
        {itens.map((item) => {
          const estilo = ESTILO_ICONE[item.icone];
          const Icone = estilo.Icone;
          const href = montarUrlCheckout(item.checkoutUrl, fallbackUrl, telefone, email);

          return (
            <article
              key={item.codigo}
              className={`rounded-xl border p-3.5 transition ${
                item.adquirido
                  ? "border-zap/25 bg-zap/[0.05]"
                  : `border-base-line bg-base-card hover:${estilo.borda}`
              }`}
            >
              <div className="flex items-start gap-3">
                <span
                  className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl ${estilo.fundo} ${estilo.cor}`}
                >
                  <Icone className="h-5 w-5" />
                </span>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-[14px] font-bold leading-snug text-texto">
                      {item.titulo}
                    </h3>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[9.5px] font-semibold uppercase tracking-wide ${
                        item.adquirido ? "bg-zap/15 text-zap" : estilo.badge
                      }`}
                    >
                      {item.adquirido ? "Liberado" : item.destaque}
                    </span>
                  </div>
                  <p className="mt-0.5 text-[12px] text-texto-mute">
                    {item.subtitulo}
                  </p>
                </div>
              </div>

              <ul className="mt-3 space-y-1.5 border-t border-base-line pt-2.5 text-[11.5px] text-texto-mute">
                {item.beneficios.map((b) => (
                  <li key={b} className="flex items-start gap-2">
                    <CheckCircle2 className={`mt-0.5 h-3.5 w-3.5 flex-shrink-0 ${estilo.cor}`} />
                    <span>{b}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-3 flex items-center justify-between gap-3">
                <span className="font-mono text-[10.5px] text-texto-dim">
                  Cód. {item.codigo}
                  {item.preco ? ` · ${item.preco}` : ""}
                </span>

                {item.adquirido ? (
                  <span className="inline-flex items-center gap-1 rounded-lg bg-zap/15 px-3 py-1.5 text-[11.5px] font-semibold text-zap">
                    <CheckCircle2 className="h-3.5 w-3.5" />
                    Ativo na conta
                  </span>
                ) : (
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-zap px-3.5 py-2 text-[12px] font-bold text-base transition hover:bg-zap/90"
                  >
                    Liberar agora
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                )}
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
