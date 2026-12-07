"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Flame,
  HardDriveDownload,
  Infinity as InfinityIcon,
  Instagram,
  MapPin,
  ShieldCheck,
  ShoppingBag,
  Sparkles,
  Star,
} from "lucide-react";
import type { AdicionalParaPainel } from "@/lib/adicionais";

const ESTILO_ICONE = {
  vitalicio: {
    Icone: InfinityIcon,
    cor: "text-zap",
    fundo: "bg-zap/15",
    badge: "bg-zap/15 text-zap",
  },
  gps: {
    Icone: MapPin,
    cor: "text-emerald-400",
    fundo: "bg-emerald-500/15",
    badge: "bg-emerald-500/15 text-emerald-300",
  },
  insta: {
    Icone: Instagram,
    cor: "text-pink-400",
    fundo: "bg-pink-500/15",
    badge: "bg-pink-500/15 text-pink-300",
  },
  backup: {
    Icone: HardDriveDownload,
    cor: "text-zap",
    fundo: "bg-zap/15",
    badge: "bg-zap/15 text-zap",
  },
  tinder: {
    Icone: Flame,
    cor: "text-rose-400",
    fundo: "bg-rose-500/15",
    badge: "bg-rose-500/15 text-rose-300",
  },
  escudo: {
    Icone: ShieldCheck,
    cor: "text-sky-400",
    fundo: "bg-sky-500/15",
    badge: "bg-sky-500/15 text-sky-300",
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

type FiltroLoja = "todos" | "meus" | "upgrades";

export default function CentralProdutos({
  itens,
  fallbackUrl,
  telefone,
  email,
  completo,
  codigoModalInicial,
  onLimparModalInicial,
  onInspecionarModulo,
  onAbrirRelatorio,
}: {
  itens: AdicionalParaPainel[];
  fallbackUrl: string;
  telefone: string;
  email: string;
  completo: boolean;
  codigoModalInicial?: string | null;
  onLimparModalInicial?: () => void;
  onInspecionarModulo: (codigo: string) => void;
  onAbrirRelatorio: () => void;
}) {
  const [filtro, setFiltro] = useState<FiltroLoja>("todos");
  const [modalItem, setModalItem] = useState<AdicionalParaPainel | null>(() =>
    codigoModalInicial
      ? itens.find((i) => i.codigo === codigoModalInicial) ?? null
      : null
  );

  useEffect(() => {
    if (!codigoModalInicial) return;
    const achado = itens.find((i) => i.codigo === codigoModalInicial);
    if (achado) {
      setModalItem(achado);
    }
    onLimparModalInicial?.();
  }, [codigoModalInicial, itens, onLimparModalInicial]);

  useEffect(() => {
    if (!modalItem) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setModalItem(null);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [modalItem]);

  function abrirModal(item: AdicionalParaPainel) {
    setModalItem(item);
    onInspecionarModulo(item.codigo);
  }

  const vitalicio = itens.find((i) => i.codigo === "PPPBFORB");
  const listaFiltrada = itens.filter((i) => {
    if (filtro === "meus") return i.adquirido;
    if (filtro === "upgrades") return !i.adquirido;
    return true;
  });

  return (
    <div className="space-y-5">
      {/* Cabeçalho Loja */}
      <div>
        <h1 className="flex items-center gap-2 text-[22px] font-extrabold tracking-tight text-texto">
          <ShoppingBag className="h-5 w-5 text-zap" />
          Loja
        </h1>
        <p className="mt-0.5 text-[12.5px] text-texto-mute">
          Desbloqueie mais poder e novos módulos de análise
        </p>
      </div>

      {/* Banner Hero Acesso Vitalício */}
      {vitalicio && !vitalicio.adquirido ? (
        <section className="hero-glow relative overflow-hidden rounded-3xl border border-zap/35 p-5">
          <div className="relative z-10 max-w-[68%]">
            <span className="inline-flex items-center gap-1 rounded-full border border-zap/35 bg-zap/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-zap">
              <Sparkles className="h-2.5 w-2.5" />
              Oferta Exclusiva
            </span>
            <h2 className="mt-2.5 text-[20px] font-extrabold leading-tight text-texto">
              Acesso Vitalício
            </h2>
            <p className="mt-1 text-[12px] leading-relaxed text-texto-mute">
              Tenha acesso permanente e libere todos os 7 dias imediatamente.
            </p>
            <Link
              href={`/produto/${vitalicio.codigo}`}
              className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-zap px-4 py-2 text-[12.5px] font-bold text-base shadow-[0_0_20px_rgba(184,255,0,0.28)] transition hover:bg-zap-dark"
            >
              Garantir Agora
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div
            aria-hidden
            className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2"
          >
            <div className="flex h-24 w-24 items-center justify-center rounded-2xl border border-zap/30 bg-zap/10 shadow-[0_0_30px_rgba(184,255,0,0.2)]">
              <InfinityIcon className="h-12 w-12 text-zap" />
            </div>
          </div>
        </section>
      ) : null}

      {/* Pills de categoria */}
      <div className="flex gap-2">
        {(
          [
            { id: "todos", rotulo: "Todos" },
            { id: "meus", rotulo: "Meus Produtos" },
            { id: "upgrades", rotulo: "Upgrades" },
          ] as const
        ).map((tab) => {
          const ativa = filtro === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFiltro(tab.id)}
              className={`rounded-full px-4 py-1.5 text-[12px] font-bold transition ${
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

      {/* Lista de Produtos */}
      <div className="space-y-3">
        {/* Produto Principal (exibido em Todos e Meus Produtos) */}
        {filtro !== "upgrades" ? (
          <article className="flex items-center gap-3.5 rounded-2xl border border-zap/30 bg-base-raise p-3.5">
            <span className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-zap/15 text-zap">
              <ShieldCheck className="h-6 w-6" />
            </span>
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-1.5">
                <h3 className="truncate text-[14px] font-bold text-texto">
                  ZapLens | Detetive I.A
                </h3>
                <CheckCircle2 className="h-3.5 w-3.5 flex-shrink-0 text-zap" />
              </div>
              <p className="mt-0.5 truncate text-[11.5px] text-texto-mute">
                {completo ? "Dossiê completo ativo" : "Relatório principal ativo"}
              </p>
              <p className="mt-0.5 font-mono text-[10px] text-texto-dim">
                Cód. PPPBFORA
              </p>
            </div>
            <button
              type="button"
              onClick={onAbrirRelatorio}
              className="flex-shrink-0 rounded-full bg-zap/15 px-3 py-1.5 text-[11.5px] font-bold text-zap transition hover:bg-zap/25"
            >
              Abrir
            </button>
          </article>
        ) : null}

        {listaFiltrada.map((item) => {
          const estilo = ESTILO_ICONE[item.icone];
          const Icone = estilo.Icone;

          return (
            <article
              key={item.codigo}
              className={`flex items-center gap-3.5 rounded-2xl border p-3.5 transition ${
                item.adquirido
                  ? "border-zap/25 bg-base-raise"
                  : "border-base-line bg-base-raise hover:border-zap/30"
              }`}
            >
              <span
                className={`flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl ${estilo.fundo} ${estilo.cor}`}
              >
                <Icone className="h-6 w-6" />
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-1.5">
                  <h3 className="truncate text-[14px] font-bold text-texto">
                    {item.titulo.split("|")[0].trim()}
                  </h3>
                  {item.adquirido ? (
                    <CheckCircle2 className="h-3.5 w-3.5 flex-shrink-0 text-zap" />
                  ) : null}
                </div>
                <p className="mt-0.5 truncate text-[11.5px] text-texto-mute">
                  {item.subtitulo}
                </p>
                <p className="mt-0.5 font-mono text-[10px] text-texto-dim">
                  {item.preco || `Cód. ${item.codigo}`}
                </p>
              </div>

              {item.adquirido ? (
                <button
                  type="button"
                  onClick={onAbrirRelatorio}
                  className="flex-shrink-0 rounded-full bg-zap/15 px-3 py-1.5 text-[11.5px] font-bold text-zap transition hover:bg-zap/25"
                >
                  Ativo
                </button>
              ) : (
                <Link
                  href={`/produto/${item.codigo}`}
                  className="inline-flex flex-shrink-0 items-center gap-1 rounded-full bg-zap px-3.5 py-1.5 text-[11.5px] font-bold text-base transition hover:bg-zap-dark"
                >
                  Desbloquear
                  <ArrowRight className="h-3 w-3" />
                </Link>
              )}
            </article>
          );
        })}
      </div>

      {/* Modal Estilo Tela Completa de Produto (Referência InstaLens) */}
      {modalItem ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-3 backdrop-blur-md sm:items-center sm:p-4"
          onClick={() => setModalItem(null)}
          role="dialog"
          aria-modal="true"
          aria-label={modalItem.titulo}
        >
          <div
            className="w-full max-w-md overflow-hidden rounded-3xl border border-base-line bg-base-DEFAULT shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {(() => {
              const estilo = ESTILO_ICONE[modalItem.icone];
              const Icone = estilo.Icone;
              const href = montarUrlCheckout(
                modalItem.checkoutUrl,
                fallbackUrl,
                telefone,
                email
              );

              return (
                <>
                  {/* Topo com destaque visual */}
                  <div className="hero-glow relative px-5 pb-6 pt-5">
                    <button
                      type="button"
                      onClick={() => setModalItem(null)}
                      aria-label="Voltar"
                      className="flex h-9 w-9 items-center justify-center rounded-full border border-base-line bg-base-raise/80 text-texto-mute transition hover:text-texto"
                    >
                      <ArrowLeft className="h-4 w-4" />
                    </button>

                    <div className="mt-4 flex justify-center">
                      <span
                        className={`flex h-20 w-20 items-center justify-center rounded-3xl border border-white/10 ${estilo.fundo} ${estilo.cor} shadow-xl`}
                      >
                        <Icone className="h-10 w-10" />
                      </span>
                    </div>
                  </div>

                  {/* Corpo do produto */}
                  <div className="px-5 pb-5 pt-4">
                    <div className="flex items-center gap-2">
                      <h3 className="text-[20px] font-extrabold text-texto">
                        {modalItem.titulo.split("|")[0].trim()}
                      </h3>
                      <CheckCircle2 className="h-4.5 w-4.5 text-zap" />
                    </div>
                    <p className="mt-1 text-[13px] text-texto-mute">
                      {modalItem.subtitulo}
                    </p>

                    <div className="mt-2.5 flex items-center gap-1.5 text-[12px] text-texto-mute">
                      <Star className="h-3.5 w-3.5 fill-alerta text-alerta" />
                      <span className="font-bold text-texto">4.9</span>
                      <span className="text-texto-dim">· Módulo oficial ({modalItem.codigo})</span>
                    </div>

                    <ul className="mt-4 space-y-2.5">
                      {modalItem.beneficios.map((b) => (
                        <li
                          key={b}
                          className="flex items-start gap-2.5 text-[13px] text-texto"
                        >
                          <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-zap" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="mt-5 rounded-2xl border border-base-line bg-base-raise p-3.5">
                      <div className="flex items-center justify-between gap-3">
                        <div>
                          <p className="flex items-center gap-1 text-[11px] font-semibold text-alerta">
                            <Sparkles className="h-3 w-3" />
                            Oferta Especial
                          </p>
                          <p className="mt-0.5 text-[11.5px] text-texto-dim">
                            Ativação automática para sua conta · acesso direto no painel
                          </p>
                        </div>
                        {modalItem.preco ? (
                          <span className="font-mono text-[18px] font-extrabold text-texto">
                            {modalItem.preco}
                          </span>
                        ) : null}
                      </div>
                    </div>

                    <a
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 flex w-full items-center justify-center gap-2 rounded-full bg-zap px-5 py-3.5 text-[14.5px] font-extrabold text-base shadow-[0_0_24px_rgba(184,255,0,0.3)] transition hover:bg-zap-dark"
                    >
                      Comprar Agora
                      <ArrowUpRight className="h-4 w-4" />
                    </a>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      ) : null}
    </div>
  );
}
