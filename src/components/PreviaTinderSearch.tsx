"use client";

import { useEffect, useRef, useState } from "react";
import {
  Brackets,
  Button,
  Card,
  Icon,
  Tag,
  pad2,
} from "@/components/zl/ZapLensDS";
import RedesSociaisStack from "./RedesSociaisStack";

const ETAPAS_SCAN = [
  {
    pct: 18,
    codigo: "DETECTING FACE GEOMETRY...",
    detalhe: "Mapeando contornos faciais",
  },
  {
    pct: 39,
    codigo: "SCANNING KEY LANDMARKS (68 PTS)...",
    detalhe: "Analisando pontos biométricos",
  },
  {
    pct: 61,
    codigo: "GENERATING FACIAL EMBEDDING...",
    detalhe: "Extraindo assinatura única",
  },
  {
    pct: 83,
    codigo: "CROSS-CHECKING TINDER, BUMBLE, HAPPN & BADOO...",
    detalhe: "Varrendo bases de relacionamento e redes",
  },
  {
    pct: 100,
    codigo: "MATCHES INDEXED · COMPUTING SCORES...",
    detalhe: "Calculando níveis de compatibilidade",
  },
];

interface PerfilEncontrado {
  id: string;
  rede: string;
  compatibilidade: number;
  status: string;
  distancia: string;
  nomeBorrado: string;
  objectPosition: string;
}

const PERFIS_ENCONTRADOS: PerfilEncontrado[] = [
  {
    id: "tinder-1",
    rede: "Tinder",
    compatibilidade: 97,
    status: "Ativo há 3 horas",
    distancia: "Raio de 4 km · 3 fotos compatíveis",
    nomeBorrado: "Perfil ativo · 29 anos",
    objectPosition: "center",
  },
  {
    id: "bumble-1",
    rede: "Bumble",
    compatibilidade: 93,
    status: "Bio atualizada há 6 dias",
    distancia: "Verificado · Região central",
    nomeBorrado: "Conta ativa · foto recente",
    objectPosition: "top",
  },
  {
    id: "happn-1",
    rede: "Happn",
    compatibilidade: 89,
    status: "Cruzamento detectado ontem",
    distancia: "23:18 · Fora do trajeto habitual",
    nomeBorrado: "Perfil próximo · ativo",
    objectPosition: "bottom",
  },
  {
    id: "badoo-1",
    rede: "Badoo",
    compatibilidade: 84,
    status: "Online ontem à noite",
    distancia: "2 fotos com alta similaridade",
    nomeBorrado: "Usuário oculto · 31 anos",
    objectPosition: "left",
  },
  {
    id: "ig-alt",
    rede: "Instagram (Secundário)",
    compatibilidade: 78,
    status: "Conta privada detectada",
    distancia: "Avatar com correspondência facial",
    nomeBorrado: "@priv.••••••",
    objectPosition: "right",
  },
  {
    id: "inner-1",
    rede: "Inner Circle",
    compatibilidade: 72,
    status: "Registro encontrado",
    distancia: "Último acesso nos últimos 14 dias",
    nomeBorrado: "Membro · perfil restrito",
    objectPosition: "center",
  },
];

export default function PreviaTinderSearch({
  adquirido,
}: {
  adquirido: boolean;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [fotoUrl, setFotoUrl] = useState<string | null>(null);
  const [fase, setFase] = useState<"idle" | "scanning" | "done">("idle");
  const [etapaIdx, setEtapaIdx] = useState(0);

  useEffect(() => {
    if (fase !== "scanning") return;
    setEtapaIdx(0);
    const timers: ReturnType<typeof setTimeout>[] = [];

    ETAPAS_SCAN.forEach((_, idx) => {
      if (idx === 0) return;
      timers.push(
        setTimeout(() => {
          setEtapaIdx(idx);
        }, idx * 1050)
      );
    });

    timers.push(
      setTimeout(() => {
        setFase("done");
      }, ETAPAS_SCAN.length * 1050 + 350)
    );

    return () => {
      timers.forEach(clearTimeout);
    };
  }, [fase]);

  function aoSelecionarArquivo(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith("image/")) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") {
        setFotoUrl(reader.result);
        setFase("scanning");
      }
    };
    reader.readAsDataURL(file);
  }

  function resetar() {
    setFotoUrl(null);
    setFase("idle");
    setEtapaIdx(0);
    if (inputRef.current) inputRef.current.value = "";
  }

  const etapaAtual = ETAPAS_SCAN[etapaIdx] ?? ETAPAS_SCAN[0];

  return (
    <div className="zl-stack">
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        onChange={aoSelecionarArquivo}
        style={{ display: "none" }}
      />

      {/* Estado 1: Upload de foto */}
      {fase === "idle" ? (
        <Card
          eyebrow="IA BIOMÉTRICA · VARREDURA FACIAL"
          title="Buscar rosto em redes e apps"
          subtitle="Envie uma foto nítida do rosto para cruzar em Tinder, Bumble, Happn, Badoo e redes sociais."
          aside={<Tag tone="signal">6+ redes</Tag>}
        >
          <div
            className="zl-row-between"
            style={{
              padding: "10px 12px",
              borderRadius: "var(--radius-sm)",
              background: "var(--surface-2)",
              border: "1px solid var(--line)",
            }}
          >
            <RedesSociaisStack />
            <span className="eyebrow zl-faint">BUSCA SIMULTÂNEA</span>
          </div>

          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            style={{
              width: "100%",
              padding: "var(--space-6) var(--space-4)",
              borderRadius: "var(--radius-md)",
              border: "1.5px dashed var(--line-strong)",
              background: "var(--surface-2)",
              color: "var(--ink)",
              cursor: "pointer",
              display: "grid",
              justifyItems: "center",
              gap: "var(--space-2)",
              textAlign: "center",
            }}
          >
            <span
              style={{
                width: 48,
                height: 48,
                borderRadius: "var(--radius-sm)",
                background: "var(--signal-soft)",
                border: "1px solid var(--line-strong)",
                display: "grid",
                placeItems: "center",
              }}
            >
              <Icon name="foco" size={22} color="var(--signal-ink)" />
            </span>
            <div className="heading">Enviar foto para análise</div>
            <div className="small zl-muted">
              JPG, PNG ou captura de tela · processamento sigiloso
            </div>
            <span style={{ marginTop: 6 }}>
              <Tag tone="signal" icon="lupa">
                Escolher foto da galeria
              </Tag>
            </span>
          </button>
        </Card>
      ) : null}

      {/* Estado 2: Scanner biométrico */}
      {fase === "scanning" && fotoUrl ? (
        <Card
          brackets
          eyebrow="BIOMETRIC SCAN ACTIVE"
          title={etapaAtual.detalhe}
          aside={
            <span className="data-lg" style={{ color: "var(--signal-ink)" }}>
              {etapaAtual.pct}%
            </span>
          }
        >
          <div
            style={{
              position: "relative",
              aspectRatio: "4 / 5",
              maxHeight: 300,
              width: "100%",
              margin: "0 auto",
              overflow: "hidden",
              borderRadius: "var(--radius-sm)",
              border: "1px solid var(--line-strong)",
              background: "#0d0d0b",
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={fotoUrl}
              alt="Foto em análise"
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                opacity: 0.78,
              }}
            />

            <Brackets color="var(--signal)" size={14} inset={10} />

            {/* Pontos de landmarks faciais */}
            <svg
              aria-hidden
              viewBox="0 0 200 240"
              style={{
                position: "absolute",
                inset: 0,
                width: "100%",
                height: "100%",
                pointerEvents: "none",
              }}
            >
              <g stroke="#ffd84d" strokeWidth="0.9" fill="none" opacity="0.65">
                <polygon points="100,52 66,88 74,148 100,174 126,148 134,88" />
                <line x1="76" y1="98" x2="124" y2="98" />
                <line x1="100" y1="52" x2="100" y2="174" />
                <line x1="84" y1="142" x2="116" y2="142" />
              </g>
              {[
                [100, 52],
                [66, 88],
                [134, 88],
                [82, 98],
                [118, 98],
                [100, 120],
                [84, 142],
                [116, 142],
                [74, 148],
                [126, 148],
                [100, 174],
              ].map(([cx, cy], idx) => (
                <circle key={idx} cx={cx} cy={cy} r="2.4" fill="#ffd84d" />
              ))}
            </svg>

            {/* Linha de varredura */}
            <div className="zl-scanline" />

            {/* Tarja inferior */}
            <div
              style={{
                position: "absolute",
                left: 10,
                right: 10,
                bottom: 10,
                padding: "8px 10px",
                borderRadius: "var(--radius-sm)",
                background: "rgba(13,13,11,0.88)",
                border: "1px solid var(--line-strong)",
              }}
            >
              <div className="data" style={{ color: "var(--signal)", fontSize: 11 }}>
                {etapaAtual.codigo}
              </div>
            </div>
          </div>

          {/* Barra de progresso */}
          <div
            style={{
              height: 6,
              borderRadius: "var(--radius-xs)",
              background: "var(--surface-2)",
              border: "1px solid var(--line)",
              overflow: "hidden",
            }}
          >
            <div
              style={{
                height: "100%",
                width: `${etapaAtual.pct}%`,
                background: "var(--signal)",
                transition: "width 600ms ease",
              }}
            />
          </div>

          {/* Log das etapas */}
          <ul
            className="zl-stack"
            style={{
              listStyle: "none",
              padding: 0,
              margin: 0,
              gap: 4,
              fontFamily: "var(--font-mono)",
              fontSize: 11,
            }}
          >
            {ETAPAS_SCAN.slice(0, etapaIdx + 1).map((et, i) => (
              <li
                key={et.codigo}
                className="zl-row-between"
                style={{
                  color:
                    i === etapaIdx ? "var(--signal-ink)" : "var(--ink-faint)",
                }}
              >
                <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {et.codigo}
                </span>
                <span>{i < etapaIdx ? "[OK]" : "..."}</span>
              </li>
            ))}
          </ul>
        </Card>
      ) : null}

      {/* Estado 3: Resultados encontrados com blur + % + rede */}
      {fase === "done" && fotoUrl ? (
        <div className="zl-stack">
          <Card
            tone="hero"
            brackets
            eyebrow="VARREDURA CONCLUÍDA · 06 REDES"
            title="06 perfis compatíveis encontrados."
            subtitle="Maior correspondência biométrica: 97% em Tinder."
            aside={
              <Button variant="secondary" size="sm" onClick={resetar}>
                Outra foto
              </Button>
            }
          >
            <div className="zl-row">
              <div
                style={{
                  width: 48,
                  height: 48,
                  borderRadius: "var(--radius-sm)",
                  border: "1.5px solid var(--signal-ink)",
                  overflow: "hidden",
                  flexShrink: 0,
                }}
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={fotoUrl}
                  alt="Foto analisada"
                  style={{ width: "100%", height: "100%", objectFit: "cover" }}
                />
              </div>
              <div className="small zl-muted">
                Perfis parcialmente censurados por segurança. Libere o módulo
                abaixo para revelar fotos sem blur e links diretos.
              </div>
            </div>
          </Card>

          <div className="zl-stack" style={{ gap: "var(--space-2)" }}>
            {PERFIS_ENCONTRADOS.map((p, idx) => (
              <div
                key={p.id}
                style={{
                  padding: "var(--space-3)",
                  borderRadius: "var(--radius-md)",
                  border: "1px solid var(--line)",
                  background: "var(--surface-1)",
                  display: "grid",
                  gap: "var(--space-2)",
                }}
              >
                <div className="zl-row" style={{ gap: "var(--space-3)" }}>
                  {/* Foto com blur */}
                  <div
                    style={{
                      position: "relative",
                      width: 54,
                      height: 54,
                      borderRadius: "var(--radius-sm)",
                      border: "1px solid var(--line-strong)",
                      overflow: "hidden",
                      flexShrink: 0,
                      background: "var(--surface-2)",
                    }}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={fotoUrl}
                      alt=""
                      style={{
                        width: "100%",
                        height: "100%",
                        objectFit: "cover",
                        objectPosition: p.objectPosition,
                        transform: "scale(1.18)",
                        filter: adquirido ? "none" : "blur(7px) brightness(0.75)",
                      }}
                    />
                    {!adquirido ? (
                      <span
                        style={{
                          position: "absolute",
                          inset: 0,
                          display: "grid",
                          placeItems: "center",
                          background: "rgba(13,13,11,0.35)",
                        }}
                      >
                        <Icon name="cadeado" size={16} color="var(--signal)" />
                      </span>
                    ) : null}
                  </div>

                  <div style={{ minWidth: 0, flex: 1 }}>
                    <div className="zl-row-between">
                      <Tag tone={idx === 0 ? "stamp" : "neutral"}>
                        {pad2(idx + 1)} · {p.rede}
                      </Tag>
                      <span
                        className="data"
                        style={{ color: "var(--signal-ink)", fontWeight: 600 }}
                      >
                        {p.compatibilidade}% MATCH
                      </span>
                    </div>
                    <div
                      className="body-strong"
                      style={{
                        marginTop: 6,
                        filter: adquirido ? "none" : "blur(4px)",
                        userSelect: adquirido ? "auto" : "none",
                      }}
                    >
                      {p.nomeBorrado}
                    </div>
                    <div className="small zl-muted">
                      {p.status} · {p.distancia}
                    </div>
                  </div>
                </div>

                {/* Barra de compatibilidade */}
                <div className="zl-row">
                  <div
                    style={{
                      flex: 1,
                      height: 5,
                      borderRadius: "var(--radius-xs)",
                      background: "var(--surface-2)",
                      border: "1px solid var(--line)",
                      overflow: "hidden",
                    }}
                  >
                    <div
                      style={{
                        height: "100%",
                        width: `${p.compatibilidade}%`,
                        background: "var(--signal)",
                      }}
                    />
                  </div>
                  <span className="eyebrow zl-faint" style={{ fontSize: 9.5 }}>
                    {adquirido ? "LIBERADO" : "BLOQUEADO"}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
