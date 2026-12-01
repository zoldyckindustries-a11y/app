"use client";

import { useEffect, useState } from "react";
import {
  CheckCheck,
  Clock,
  Eye,
  Forward,
  HardDrive,
  Image as ImageIcon,
  MessageCircle,
  Mic,
  Pause,
  Play,
  ShieldCheck,
  Trash2,
  Video,
  X,
} from "lucide-react";
import type { Bloco, DadosConversa } from "@/lib/conteudo-exemplo";

/* ───────────────────────────── conversas ────────────────────────────── */

export function ConversaView({ conversa }: { conversa: DadosConversa }) {
  return (
    <div className="overflow-hidden rounded-xl border border-base-line">
      <div className="flex items-center gap-2.5 bg-base-panel px-3 py-2.5">
        <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-base-line">
          <MessageCircle className="h-4 w-4 text-texto-dim" />
        </div>
        <div className="min-w-0 flex-1">
          <p className="truncate text-[13px] font-semibold text-texto">
            {conversa.contato}
          </p>
          <p className="truncate text-[11px] text-texto-dim">
            {conversa.status || conversa.quando}
          </p>
        </div>
        <span className="flex-shrink-0 rounded-md bg-zap/15 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-zap">
          Recuperada
        </span>
      </div>

      <div className="papel-conversa space-y-1.5 px-3 py-3.5">
        {conversa.mensagens.map((m, i) => {
          const meu = m.de === "alvo";
          return (
            <div key={i}>
              {m.divisor ? (
                <div className="my-2 flex justify-center">
                  <span className="rounded-md bg-base-panel/90 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-texto-dim">
                    {m.divisor}
                  </span>
                </div>
              ) : null}
              <div className={`flex ${meu ? "justify-end" : "justify-start"}`}>
                <div
                  className={`relative max-w-[85%] rounded-lg px-2.5 py-1.5 ${
                    meu ? "bg-zap-deep" : "bg-base-panel"
                  } ${m.recuperada ? "ring-1 ring-alerta/45" : ""}`}
                >
                  {m.recuperada ? (
                    <p className="mb-1 flex items-center gap-1 text-[10px] font-medium uppercase tracking-wide text-alerta">
                      <Trash2 className="h-2.5 w-2.5" />
                      Apagada · restaurada
                    </p>
                  ) : null}
                  {m.encaminhada ? (
                    <p className="mb-0.5 flex items-center gap-1 text-[10px] italic text-texto-dim">
                      <Forward className="h-2.5 w-2.5" />
                      Encaminhada
                    </p>
                  ) : null}
                  <p className="whitespace-pre-line break-words text-[13.5px] leading-snug text-texto">
                    {m.texto}
                  </p>
                  <p className="mt-0.5 flex items-center justify-end gap-1 text-[10px] text-texto-dim">
                    {m.hora}
                    {meu ? <CheckCheck className="h-3 w-3 text-tick" /> : null}
                  </p>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {conversa.nota ? (
        <p className="border-t border-base-line bg-base-raise px-3 py-2.5 text-[11.5px] leading-relaxed text-texto-dim">
          {conversa.nota}
        </p>
      ) : null}
    </div>
  );
}

export function ConversasAbas({
  bloco,
}: {
  bloco: Extract<Bloco, { tipo: "conversas_abas" }>;
}) {
  const [ativa, setAtiva] = useState(0);
  const abaAtual = bloco.abas[ativa] ?? bloco.abas[0];
  if (!abaAtual) return null;

  return (
    <div className="space-y-2.5">
      <div
        className="sem-barra flex gap-1.5 overflow-x-auto pb-0.5"
        role="tablist"
        aria-label="Conversas recuperadas"
      >
        {bloco.abas.map((aba, i) => {
          const selecionada = i === ativa;
          return (
            <button
              key={aba.rotulo}
              type="button"
              role="tab"
              aria-selected={selecionada}
              onClick={() => setAtiva(i)}
              className={`flex-shrink-0 rounded-lg border px-2.5 py-1.5 text-[11.5px] font-medium transition ${
                selecionada
                  ? "border-zap/40 bg-zap/15 text-zap"
                  : "border-base-line bg-base-panel text-texto-dim hover:text-texto"
              }`}
            >
              {aba.rotulo}
            </button>
          );
        })}
      </div>
      <ConversaView conversa={abaAtual.conversa} />
    </div>
  );
}

/* ────────────────────────────── galeria ─────────────────────────────── */

const FORMATO = {
  foto: { rotulo: "Foto", Icone: ImageIcon },
  video: { rotulo: "Vídeo", Icone: Video },
  audio: { rotulo: "Áudio", Icone: Mic },
  unica: { rotulo: "Visualização única", Icone: Eye },
} as const;

type ItemGaleria = Extract<Bloco, { tipo: "galeria" }>["itens"][number];

export function GaleriaInterativa({
  bloco,
}: {
  bloco: Extract<Bloco, { tipo: "galeria" }>;
}) {
  const [selecionado, setSelecionado] = useState<ItemGaleria | null>(null);

  useEffect(() => {
    if (!selecionado) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setSelecionado(null);
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [selecionado]);

  return (
    <div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
        {bloco.itens.map((item, i) => {
          const { rotulo, Icone } = FORMATO[item.formato];
          const unica = item.formato === "unica";
          return (
            <button
              key={i}
              type="button"
              onClick={() => setSelecionado(item)}
              className="group overflow-hidden rounded-xl border border-base-line bg-base-raise text-left transition hover:border-zap/40"
            >
              <div className="malha relative flex h-20 items-center justify-center bg-base-panel">
                <Icone
                  className={`h-6 w-6 transition group-hover:scale-110 ${
                    unica ? "text-alerta" : "text-texto-dim"
                  }`}
                />
                {unica ? (
                  <span className="absolute right-1.5 top-1.5 rounded bg-alerta/20 px-1.5 py-0.5 text-[9px] font-bold uppercase tracking-wide text-alerta">
                    1x
                  </span>
                ) : null}
              </div>
              <div className="px-2.5 py-2">
                <p className="truncate text-[12px] font-semibold text-texto">
                  {item.rotulo}
                </p>
                <p className="mt-0.5 text-[10.5px] text-texto-dim">{rotulo}</p>
                <p className="mt-1 flex items-center gap-1 text-[10.5px] text-texto-dim">
                  <Clock className="h-2.5 w-2.5 flex-shrink-0" />
                  <span className="truncate">{item.hora}</span>
                </p>
                {item.origem ? (
                  <p className="mt-0.5 truncate text-[10.5px] text-texto-dim">
                    {item.origem}
                  </p>
                ) : null}
              </div>
            </button>
          );
        })}
      </div>

      {bloco.nota ? (
        <p className="mt-3 text-[12px] leading-relaxed text-texto-dim">
          {bloco.nota}
        </p>
      ) : null}

      {selecionado ? (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-4 backdrop-blur-sm sm:items-center"
          onClick={() => setSelecionado(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Metadados da mídia restaurada"
        >
          <div
            className="w-full max-w-sm rounded-2xl border border-base-line bg-base-raise p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 border-b border-base-line pb-3">
              <div>
                <p className="text-[10.5px] font-semibold uppercase tracking-wider text-zap">
                  Registro de mídia restaurada
                </p>
                <h3 className="mt-0.5 text-[15px] font-bold text-texto">
                  {selecionado.rotulo}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelecionado(null)}
                className="rounded-lg p-1 text-texto-dim transition hover:bg-base-panel hover:text-texto"
                aria-label="Fechar"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <dl className="mt-3 space-y-2 text-[12px]">
              <div className="flex justify-between gap-3">
                <dt className="text-texto-dim">Arquivo</dt>
                <dd className="truncate font-mono text-texto">
                  {selecionado.arquivo ?? "MEDIA_BACKUP.dat"}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-texto-dim">Formato</dt>
                <dd className="text-texto">
                  {FORMATO[selecionado.formato].rotulo}
                </dd>
              </div>
              <div className="flex justify-between gap-3">
                <dt className="text-texto-dim">Horário original</dt>
                <dd className="text-texto">{selecionado.hora}</dd>
              </div>
              {selecionado.origem ? (
                <div className="flex justify-between gap-3">
                  <dt className="text-texto-dim">Contato</dt>
                  <dd className="font-mono text-texto">{selecionado.origem}</dd>
                </div>
              ) : null}
              {selecionado.tamanho ? (
                <div className="flex justify-between gap-3">
                  <dt className="text-texto-dim">Tamanho</dt>
                  <dd className="text-texto">{selecionado.tamanho}</dd>
                </div>
              ) : null}
              {selecionado.resolucao ? (
                <div className="flex justify-between gap-3">
                  <dt className="text-texto-dim">Resolução</dt>
                  <dd className="text-texto">{selecionado.resolucao}</dd>
                </div>
              ) : null}
              {selecionado.dispositivo ? (
                <div className="flex justify-between gap-3">
                  <dt className="text-texto-dim">Origem no backup</dt>
                  <dd className="text-right text-texto">{selecionado.dispositivo}</dd>
                </div>
              ) : null}
            </dl>

            <div className="mt-4 flex items-center gap-2 rounded-xl border border-base-line bg-base-panel px-3 py-2 text-[11px] text-texto-mute">
              <HardDrive className="h-3.5 w-3.5 flex-shrink-0 text-zap" />
              <span>Metadados íntegros · validado via backup local</span>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

/* ────────────────────────────── áudios ──────────────────────────────── */

function onda(indice: number, barra: number): number {
  return 22 + ((barra * 37 + indice * 11) % 72);
}

function duracaoParaSegundos(texto: string): number {
  const [m, s] = texto.split(":").map((n) => parseInt(n, 10) || 0);
  return Math.max(1, m * 60 + s);
}

function formatarSegundos(seg: number): string {
  const m = Math.floor(seg / 60);
  const s = Math.floor(seg % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}

export function AudiosInterativos({
  bloco,
}: {
  bloco: Extract<Bloco, { tipo: "audios" }>;
}) {
  const [tocando, setTocando] = useState<number | null>(null);
  const [progressoSeg, setProgressoSeg] = useState<Record<number, number>>({});
  const [velocidade, setVelocidade] = useState<1 | 1.5 | 2>(1);

  useEffect(() => {
    if (tocando === null) return;
    const item = bloco.itens[tocando];
    if (!item) return;
    const total = duracaoParaSegundos(item.duracao);

    const id = setInterval(() => {
      setProgressoSeg((prev) => {
        const atual = (prev[tocando] ?? 0) + 0.25 * velocidade;
        if (atual >= total) {
          setTocando(null);
          return { ...prev, [tocando]: 0 };
        }
        return { ...prev, [tocando]: atual };
      });
    }, 250);

    return () => clearInterval(id);
  }, [tocando, velocidade, bloco.itens]);

  function alternarPlay(indice: number) {
    setTocando((atual) => (atual === indice ? null : indice));
  }

  function alternarVelocidade() {
    setVelocidade((v) => (v === 1 ? 1.5 : v === 1.5 ? 2 : 1));
  }

  return (
    <div>
      <div className="space-y-2.5">
        {bloco.itens.map((item, i) => {
          const meu = item.de === "alvo";
          const ativo = tocando === i;
          const total = duracaoParaSegundos(item.duracao);
          const decorrido = progressoSeg[i] ?? 0;
          const razao = Math.min(1, decorrido / total);
          const barras = 24;

          return (
            <div key={i} className={`flex ${meu ? "justify-end" : "justify-start"}`}>
              <div
                className={`w-[92%] rounded-xl px-3 py-2.5 ${
                  meu ? "bg-zap-deep" : "bg-base-panel"
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <button
                    type="button"
                    onClick={() => alternarPlay(i)}
                    aria-label={ativo ? "Pausar áudio" : "Reproduzir áudio"}
                    className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-white/15 text-texto transition hover:bg-white/25"
                  >
                    {ativo ? (
                      <Pause className="h-3.5 w-3.5 fill-texto" />
                    ) : (
                      <Play className="h-3.5 w-3.5 translate-x-[1px] fill-texto" />
                    )}
                  </button>

                  <span className="flex h-6 flex-1 items-center gap-[2px]" aria-hidden>
                    {Array.from({ length: barras }).map((_, b) => {
                      const preenchida = b / barras <= razao && decorrido > 0;
                      return (
                        <span
                          key={b}
                          className={`flex-1 rounded-full transition-colors ${
                            preenchida ? "bg-zap" : "bg-white/35"
                          }`}
                          style={{ height: `${onda(i, b)}%` }}
                        />
                      );
                    })}
                  </span>

                  <button
                    type="button"
                    onClick={alternarVelocidade}
                    className="flex-shrink-0 rounded-md bg-white/10 px-1.5 py-0.5 text-[10px] font-semibold tabular-nums text-texto-mute transition hover:bg-white/20"
                    title="Alterar velocidade"
                  >
                    {velocidade}x
                  </button>

                  <span className="flex-shrink-0 text-[11px] tabular-nums text-texto-mute">
                    {ativo || decorrido > 0
                      ? formatarSegundos(decorrido)
                      : item.duracao}
                  </span>
                </div>

                {item.transcricao ? (
                  <p className="mt-2 border-t border-white/10 pt-2 text-[12.5px] italic leading-snug text-texto-mute">
                    {item.transcricao}
                  </p>
                ) : null}

                <div className="mt-1 flex items-center justify-between text-[10px] text-texto-dim">
                  <span className="flex items-center gap-1">
                    <ShieldCheck className="h-2.5 w-2.5 text-zap" />
                    Transcrição automática
                  </span>
                  <span className="tabular-nums">{item.hora}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      {bloco.nota ? (
        <p className="mt-3 text-[12px] leading-relaxed text-texto-dim">
          {bloco.nota}
        </p>
      ) : null}
    </div>
  );
}
