"use client";

import { useEffect, useState } from "react";
import type { Bloco, DadosConversa } from "@/lib/conteudo-exemplo";
import { Brackets, Button, Icon, Tag, type IconName } from "@/components/zl/ZapLensDS";

/* ───────────────────────────── conversas ────────────────────────────── */

export function ConversaView({ conversa }: { conversa: DadosConversa }) {
  return (
    <div
      style={{
        overflow: "hidden",
        borderRadius: "var(--radius-md)",
        border: "1px solid var(--line)",
        background: "var(--surface-2)",
      }}
    >
      <div
        className="zl-row-between"
        style={{
          padding: "10px 12px",
          background: "var(--surface-1)",
          borderBottom: "1px solid var(--line)",
        }}
      >
        <div className="zl-row" style={{ minWidth: 0 }}>
          <span
            style={{
              width: 32,
              height: 32,
              borderRadius: "var(--radius-sm)",
              background: "var(--surface-2)",
              border: "1px solid var(--line)",
              display: "grid",
              placeItems: "center",
              flexShrink: 0,
            }}
          >
            <Icon name="perfil" size={16} color="var(--ink-muted)" />
          </span>
          <div style={{ minWidth: 0 }}>
            <div className="body-strong" style={{ whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>
              {conversa.contato}
            </div>
            <div className="data zl-faint">
              {conversa.status || conversa.quando}
            </div>
          </div>
        </div>
        <Tag tone="trace">Recuperada</Tag>
      </div>

      <div
        className="zl-stack"
        style={{
          padding: "var(--space-3)",
          gap: "var(--space-2)",
          backgroundImage:
            "radial-gradient(color-mix(in srgb, var(--ink) 7%, transparent) 1px, transparent 1px)",
          backgroundSize: "14px 14px",
        }}
      >
        {conversa.mensagens.map((m, i) => {
          const meu = m.de === "alvo";
          return (
            <div key={i}>
              {m.divisor ? (
                <div
                  style={{
                    display: "flex",
                    justifyContent: "center",
                    margin: "8px 0",
                  }}
                >
                  <Tag tone="neutral">{m.divisor}</Tag>
                </div>
              ) : null}
              <div
                style={{
                  display: "flex",
                  justifyContent: meu ? "flex-end" : "flex-start",
                }}
              >
                <div
                  style={{
                    maxWidth: "85%",
                    borderRadius: "var(--radius-sm)",
                    padding: "8px 10px",
                    background: meu ? "var(--surface-3)" : "var(--surface-1)",
                    border: m.recuperada
                      ? "1px solid var(--stamp)"
                      : "1px solid var(--line)",
                  }}
                >
                  {m.recuperada ? (
                    <div
                      className="eyebrow"
                      style={{
                        color: "var(--stamp)",
                        marginBottom: 4,
                        display: "flex",
                        alignItems: "center",
                        gap: 4,
                      }}
                    >
                      <Icon name="alerta" size={11} color="var(--stamp)" />
                      APAGADA · RESTAURADA
                    </div>
                  ) : null}
                  {m.encaminhada ? (
                    <div className="eyebrow zl-faint" style={{ marginBottom: 2 }}>
                      ENCAMINHADA
                    </div>
                  ) : null}
                  <p
                    className="body"
                    style={{
                      margin: 0,
                      whiteSpace: "pre-line",
                      wordBreak: "break-word",
                    }}
                  >
                    {m.texto}
                  </p>
                  <div
                    className="data zl-faint"
                    style={{
                      marginTop: 4,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "flex-end",
                      gap: 4,
                      fontSize: 10.5,
                    }}
                  >
                    <span>{m.hora}</span>
                    {meu ? <Icon name="check" size={11} color="var(--trace)" /> : null}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {conversa.nota ? (
        <p
          className="small zl-muted"
          style={{
            margin: 0,
            padding: "10px 12px",
            borderTop: "1px solid var(--line)",
            background: "var(--surface-1)",
          }}
        >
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
    <div className="zl-stack" style={{ gap: "var(--space-2)" }}>
      <div
        className="zl-chips"
        role="tablist"
        aria-label="Conversas recuperadas"
      >
        {bloco.abas.map((aba, i) => (
          <button
            key={aba.rotulo}
            type="button"
            role="tab"
            aria-selected={i === ativa}
            onClick={() => setAtiva(i)}
            className="zl-chip"
            data-active={i === ativa}
          >
            {aba.rotulo}
          </button>
        ))}
      </div>
      <ConversaView conversa={abaAtual.conversa} />
    </div>
  );
}

/* ────────────────────────────── galeria ─────────────────────────────── */

const FORMATO: Record<
  Extract<Bloco, { tipo: "galeria" }>["itens"][number]["formato"],
  { rotulo: string; icon: IconName }
> = {
  foto: { rotulo: "Foto", icon: "foco" },
  video: { rotulo: "Vídeo", icon: "produtos" },
  audio: { rotulo: "Áudio", icon: "lupa" },
  unica: { rotulo: "Visualização única", icon: "alerta" },
};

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
    <div className="zl-stack" style={{ gap: "var(--space-3)" }}>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(145px, 1fr))",
          gap: "var(--space-2)",
        }}
      >
        {bloco.itens.map((item, i) => {
          const { rotulo, icon } = FORMATO[item.formato];
          const unica = item.formato === "unica";
          return (
            <button
              key={i}
              type="button"
              onClick={() => setSelecionado(item)}
              style={{
                overflow: "hidden",
                borderRadius: "var(--radius-sm)",
                border: unica
                  ? "1px solid var(--stamp)"
                  : "1px solid var(--line)",
                background: "var(--surface-2)",
                textAlign: "left",
                padding: 0,
                cursor: "pointer",
                color: "var(--ink)",
              }}
            >
              <div
                style={{
                  position: "relative",
                  height: 76,
                  display: "grid",
                  placeItems: "center",
                  background: "var(--surface-3)",
                  backgroundImage:
                    "radial-gradient(color-mix(in srgb, var(--ink) 12%, transparent) 1px, transparent 1px)",
                  backgroundSize: "10px 10px",
                }}
              >
                <Icon
                  name={icon}
                  size={22}
                  color={unica ? "var(--stamp)" : "var(--ink-muted)"}
                />
                {unica ? (
                  <span
                    style={{
                      position: "absolute",
                      top: 6,
                      right: 6,
                    }}
                  >
                    <Tag tone="stamp">1X</Tag>
                  </span>
                ) : null}
              </div>
              <div style={{ padding: "8px 10px", display: "grid", gap: 2 }}>
                <div
                  className="body-strong"
                  style={{
                    fontSize: 12.5,
                    whiteSpace: "nowrap",
                    overflow: "hidden",
                    textOverflow: "ellipsis",
                  }}
                >
                  {item.rotulo}
                </div>
                <div className="eyebrow zl-faint" style={{ fontSize: 9.5 }}>
                  {rotulo}
                </div>
                <div className="data zl-muted" style={{ fontSize: 11 }}>
                  {item.hora}
                </div>
                {item.origem ? (
                  <div
                    className="data zl-faint"
                    style={{
                      fontSize: 10.5,
                      whiteSpace: "nowrap",
                      overflow: "hidden",
                      textOverflow: "ellipsis",
                    }}
                  >
                    {item.origem}
                  </div>
                ) : null}
              </div>
            </button>
          );
        })}
      </div>

      {bloco.nota ? (
        <p className="small zl-muted" style={{ margin: 0 }}>
          {bloco.nota}
        </p>
      ) : null}

      {selecionado ? (
        <div
          className="zl-modal-scrim"
          onClick={() => setSelecionado(null)}
          role="dialog"
          aria-modal="true"
          aria-label="Metadados da mídia restaurada"
        >
          <div
            className="zl-modal-sheet"
            style={{ position: "relative", padding: "var(--space-5)" }}
            onClick={(e) => e.stopPropagation()}
          >
            <Brackets color="var(--line-strong)" size={10} />
            <div
              className="zl-row-between"
              style={{
                paddingBottom: "var(--space-3)",
                borderBottom: "1px solid var(--line)",
              }}
            >
              <div>
                <div className="eyebrow" style={{ color: "var(--signal-ink)" }}>
                  REGISTRO DE MÍDIA RESTAURADA
                </div>
                <h3 className="heading" style={{ margin: "4px 0 0" }}>
                  {selecionado.rotulo}
                </h3>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setSelecionado(null)}
              >
                Fechar
              </Button>
            </div>

            <dl
              className="zl-stack"
              style={{ gap: "var(--space-2)", margin: "var(--space-4) 0" }}
            >
              <div className="zl-row-between">
                <dt className="eyebrow zl-faint">ARQUIVO</dt>
                <dd className="data" style={{ margin: 0 }}>
                  {selecionado.arquivo ?? "MEDIA_BACKUP.dat"}
                </dd>
              </div>
              <div className="zl-row-between">
                <dt className="eyebrow zl-faint">FORMATO</dt>
                <dd className="small" style={{ margin: 0 }}>
                  {FORMATO[selecionado.formato].rotulo}
                </dd>
              </div>
              <div className="zl-row-between">
                <dt className="eyebrow zl-faint">HORÁRIO ORIGINAL</dt>
                <dd className="data" style={{ margin: 0 }}>
                  {selecionado.hora}
                </dd>
              </div>
              {selecionado.origem ? (
                <div className="zl-row-between">
                  <dt className="eyebrow zl-faint">CONTATO</dt>
                  <dd className="data" style={{ margin: 0 }}>
                    {selecionado.origem}
                  </dd>
                </div>
              ) : null}
              {selecionado.tamanho ? (
                <div className="zl-row-between">
                  <dt className="eyebrow zl-faint">TAMANHO</dt>
                  <dd className="data" style={{ margin: 0 }}>
                    {selecionado.tamanho}
                  </dd>
                </div>
              ) : null}
              {selecionado.resolucao ? (
                <div className="zl-row-between">
                  <dt className="eyebrow zl-faint">RESOLUÇÃO</dt>
                  <dd className="data" style={{ margin: 0 }}>
                    {selecionado.resolucao}
                  </dd>
                </div>
              ) : null}
              {selecionado.dispositivo ? (
                <div className="zl-row-between">
                  <dt className="eyebrow zl-faint">ORIGEM NO BACKUP</dt>
                  <dd className="small" style={{ margin: 0, textAlign: "right" }}>
                    {selecionado.dispositivo}
                  </dd>
                </div>
              ) : null}
            </dl>

            <div
              className="zl-row small zl-muted"
              style={{
                padding: "8px 10px",
                borderRadius: "var(--radius-sm)",
                background: "var(--surface-2)",
                border: "1px solid var(--line)",
              }}
            >
              <Icon name="check" size={14} color="var(--trace)" />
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
    <div className="zl-stack" style={{ gap: "var(--space-2)" }}>
      {bloco.itens.map((item, i) => {
        const meu = item.de === "alvo";
        const ativo = tocando === i;
        const total = duracaoParaSegundos(item.duracao);
        const decorrido = progressoSeg[i] ?? 0;
        const razao = Math.min(1, decorrido / total);
        const barras = 24;

        return (
          <div
            key={i}
            style={{
              display: "flex",
              justifyContent: meu ? "flex-end" : "flex-start",
            }}
          >
            <div
              style={{
                width: "92%",
                borderRadius: "var(--radius-sm)",
                padding: "10px 12px",
                background: meu ? "var(--surface-3)" : "var(--surface-2)",
                border: "1px solid var(--line)",
              }}
            >
              <div className="zl-row" style={{ gap: 10 }}>
                <button
                  type="button"
                  onClick={() => alternarPlay(i)}
                  aria-label={ativo ? "Pausar áudio" : "Reproduzir áudio"}
                  className="data"
                  style={{
                    width: 32,
                    height: 32,
                    borderRadius: "var(--radius-sm)",
                    background: ativo ? "var(--signal)" : "var(--surface-1)",
                    color: ativo ? "var(--on-signal)" : "var(--ink)",
                    border: "1px solid var(--line-strong)",
                    cursor: "pointer",
                    display: "grid",
                    placeItems: "center",
                    flexShrink: 0,
                  }}
                >
                  {ativo ? "II" : "▶"}
                </button>

                <span
                  style={{
                    display: "flex",
                    height: 24,
                    flex: 1,
                    alignItems: "center",
                    gap: 2,
                  }}
                  aria-hidden
                >
                  {Array.from({ length: barras }).map((_, b) => {
                    const preenchida = b / barras <= razao && decorrido > 0;
                    return (
                      <span
                        key={b}
                        style={{
                          flex: 1,
                          height: `${onda(i, b)}%`,
                          borderRadius: 1,
                          background: preenchida
                            ? "var(--signal)"
                            : "var(--line-strong)",
                        }}
                      />
                    );
                  })}
                </span>

                <button
                  type="button"
                  onClick={alternarVelocidade}
                  className="data"
                  style={{
                    padding: "2px 6px",
                    borderRadius: "var(--radius-xs)",
                    background: "var(--surface-1)",
                    border: "1px solid var(--line)",
                    color: "var(--ink-muted)",
                    cursor: "pointer",
                    fontSize: 10.5,
                  }}
                  title="Alterar velocidade"
                >
                  {velocidade}x
                </button>

                <span className="data zl-muted" style={{ fontSize: 11 }}>
                  {ativo || decorrido > 0
                    ? formatarSegundos(decorrido)
                    : item.duracao}
                </span>
              </div>

              {item.transcricao ? (
                <p
                  className="small zl-muted"
                  style={{
                    margin: "8px 0 0",
                    paddingTop: 8,
                    borderTop: "1px solid var(--line)",
                    fontStyle: "italic",
                  }}
                >
                  {item.transcricao}
                </p>
              ) : null}

              <div
                className="zl-row-between eyebrow zl-faint"
                style={{ marginTop: 6, fontSize: 9.5 }}
              >
                <span className="zl-row" style={{ gap: 4 }}>
                  <Icon name="check" size={11} color="var(--trace)" />
                  TRANSCRIÇÃO AUTOMÁTICA
                </span>
                <span>{item.hora}</span>
              </div>
            </div>
          </div>
        );
      })}
      {bloco.nota ? (
        <p className="small zl-muted" style={{ margin: "4px 0 0" }}>
          {bloco.nota}
        </p>
      ) : null}
    </div>
  );
}
