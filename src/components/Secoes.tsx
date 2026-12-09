"use client";

import type { Bloco } from "@/lib/conteudo-exemplo";
import type { SecaoRenderizada } from "@/lib/relatorio";
import {
  Button,
  Card,
  Icon,
  Redacted,
  Tag,
  type IconName,
} from "@/components/zl/ZapLensDS";
import {
  AudiosInterativos,
  ConversaView,
  ConversasAbas,
  GaleriaInterativa,
} from "./BlocosInterativos";

/* ───────────────────────────── blocos ───────────────────────────────── */

function Metricas({ bloco }: { bloco: Extract<Bloco, { tipo: "metricas" }> }) {
  return (
    <dl
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(2, 1fr)",
        gap: "var(--space-2)",
        margin: 0,
      }}
    >
      {bloco.itens.map((item) => (
        <div
          key={item.rotulo}
          style={{
            borderRadius: "var(--radius-sm)",
            border: "1px solid var(--line)",
            background: "var(--surface-2)",
            padding: "10px 12px",
          }}
        >
          <dt className="eyebrow zl-faint">{item.rotulo}</dt>
          <dd
            className="data-lg"
            style={{
              margin: "6px 0 0",
              color: item.destaque ? "var(--signal-ink)" : "var(--ink)",
            }}
          >
            {item.valor}
          </dd>
          {item.nota ? (
            <p className="small zl-muted" style={{ margin: "4px 0 0" }}>
              {item.nota}
            </p>
          ) : null}
        </div>
      ))}
    </dl>
  );
}

function Locais({ bloco }: { bloco: Extract<Bloco, { tipo: "locais" }> }) {
  return (
    <ol
      className="zl-stack"
      style={{
        listStyle: "none",
        padding: 0,
        margin: 0,
        gap: "var(--space-2)",
      }}
    >
      {bloco.itens.map((item, i) => (
        <li
          key={i}
          style={{
            borderRadius: "var(--radius-sm)",
            border: item.foraDaRotina
              ? "1px solid var(--stamp)"
              : "1px solid var(--line)",
            background: item.foraDaRotina
              ? "var(--stamp-soft)"
              : "var(--surface-2)",
            padding: "10px 12px",
            display: "grid",
            gap: 4,
          }}
        >
          <div className="zl-row-between">
            <span className="zl-row body-strong" style={{ minWidth: 0 }}>
              <Icon
                name="foco"
                size={14}
                color={item.foraDaRotina ? "var(--stamp)" : "var(--ink-muted)"}
              />
              <span style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {item.local}
              </span>
            </span>
            <span className="data zl-faint" style={{ flexShrink: 0 }}>
              {item.quando}
            </span>
          </div>
          <p className="small zl-muted" style={{ margin: "0 0 0 22px" }}>
            {item.detalhe}
          </p>
          {item.coordenadas || item.precisao ? (
            <div
              className="zl-row data zl-faint"
              style={{ marginLeft: 22, flexWrap: "wrap", fontSize: 11 }}
            >
              {item.coordenadas ? <span>{item.coordenadas}</span> : null}
              {item.precisao ? (
                <Tag tone="neutral">Precisão {item.precisao}</Tag>
              ) : null}
            </div>
          ) : null}
          {item.foraDaRotina ? (
            <div style={{ marginLeft: 22, marginTop: 2 }}>
              <Tag tone="stamp">Fora da rotina</Tag>
            </div>
          ) : null}
        </li>
      ))}
    </ol>
  );
}

function Perfis({ bloco }: { bloco: Extract<Bloco, { tipo: "perfis" }> }) {
  return (
    <ul
      className="zl-stack"
      style={{
        listStyle: "none",
        padding: 0,
        margin: 0,
        gap: "var(--space-2)",
      }}
    >
      {bloco.itens.map((item, i) => (
        <li
          key={i}
          className="zl-row-between"
          style={{
            padding: "10px 12px",
            borderRadius: "var(--radius-sm)",
            border: "1px solid var(--line)",
            background: "var(--surface-2)",
          }}
        >
          <div className="zl-row" style={{ minWidth: 0 }}>
            <span
              style={{
                width: 34,
                height: 34,
                borderRadius: "var(--radius-sm)",
                background: "var(--surface-3)",
                border: "1px solid var(--line)",
                display: "grid",
                placeItems: "center",
                flexShrink: 0,
              }}
            >
              <Icon name="perfil" size={16} color="var(--ink-muted)" />
            </span>
            <div style={{ minWidth: 0 }}>
              <div className="body-strong">{item.plataforma}</div>
              <div className="data zl-muted">{item.identificador}</div>
              <div className="small zl-faint">{item.detalhe}</div>
            </div>
          </div>
          {item.ativo ? (
            <Tag tone="trace" dot>
              Ativo
            </Tag>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

function Analise({ bloco }: { bloco: Extract<Bloco, { tipo: "analise" }> }) {
  return (
    <div className="zl-stack" style={{ gap: "var(--space-3)" }}>
      {bloco.itens.map((item, i) => {
        const alto = item.valor >= 60;
        return (
          <div key={i}>
            <div className="zl-row-between">
              <span className="body-strong">{item.rotulo}</span>
              <span
                className="data"
                style={{ color: alto ? "var(--stamp)" : "var(--signal-ink)" }}
              >
                {item.valor}%
              </span>
            </div>
            <div
              style={{
                marginTop: 6,
                height: 6,
                borderRadius: "var(--radius-xs)",
                background: "var(--surface-2)",
                border: "1px solid var(--line)",
                overflow: "hidden",
              }}
              role="img"
              aria-label={`${item.rotulo}: ${item.valor} por cento`}
            >
              <div
                style={{
                  height: "100%",
                  width: `${Math.min(100, Math.max(2, item.valor))}%`,
                  background: alto ? "var(--stamp)" : "var(--signal)",
                }}
              />
            </div>
            <p className="small zl-muted" style={{ margin: "6px 0 0" }}>
              {item.nota}
            </p>
          </div>
        );
      })}
    </div>
  );
}

function Aviso({ bloco }: { bloco: Extract<Bloco, { tipo: "aviso" }> }) {
  const alerta = bloco.tom !== "neutro";
  return (
    <div
      style={{
        borderRadius: "var(--radius-sm)",
        border: alerta ? "1px solid var(--stamp)" : "1px solid var(--line)",
        background: alerta ? "var(--stamp-soft)" : "var(--surface-2)",
        padding: "12px 14px",
      }}
    >
      <div
        className="zl-row body-strong"
        style={{ color: alerta ? "var(--stamp)" : "var(--ink)" }}
      >
        <Icon
          name="alerta"
          size={15}
          color={alerta ? "var(--stamp)" : "var(--ink-muted)"}
        />
        <span>{bloco.titulo}</span>
      </div>
      <p className="small zl-muted" style={{ margin: "6px 0 0" }}>
        {bloco.texto}
      </p>
    </div>
  );
}

function Blocos({ blocos }: { blocos: Bloco[] }) {
  return (
    <div className="zl-stack" style={{ gap: "var(--space-4)" }}>
      {blocos.map((bloco, i) => {
        switch (bloco.tipo) {
          case "metricas":
            return <Metricas key={i} bloco={bloco} />;
          case "conversa":
            return <ConversaView key={i} conversa={bloco} />;
          case "conversas_abas":
            return <ConversasAbas key={i} bloco={bloco} />;
          case "galeria":
            return <GaleriaInterativa key={i} bloco={bloco} />;
          case "locais":
            return <Locais key={i} bloco={bloco} />;
          case "audios":
            return <AudiosInterativos key={i} bloco={bloco} />;
          case "perfis":
            return <Perfis key={i} bloco={bloco} />;
          case "analise":
            return <Analise key={i} bloco={bloco} />;
          case "aviso":
            return <Aviso key={i} bloco={bloco} />;
          case "texto":
            return (
              <div key={i} className="zl-stack" style={{ gap: "var(--space-2)" }}>
                {bloco.paragrafos.map((p, j) => (
                  <p key={j} className="body zl-muted" style={{ margin: 0 }}>
                    {p}
                  </p>
                ))}
              </div>
            );
          case "lista":
            return (
              <ul
                key={i}
                className="zl-stack"
                style={{ listStyle: "none", padding: 0, margin: 0, gap: "var(--space-2)" }}
              >
                {bloco.itens.map((item, j) => (
                  <li
                    key={j}
                    style={{
                      borderRadius: "var(--radius-sm)",
                      border: "1px solid var(--line)",
                      background: "var(--surface-2)",
                      padding: "10px 12px",
                    }}
                  >
                    <div className="zl-row-between">
                      <span className="body-strong">{item.titulo}</span>
                      {item.marca ? <Tag tone="neutral">{item.marca}</Tag> : null}
                    </div>
                    <p className="small zl-muted" style={{ margin: "4px 0 0" }}>
                      {item.detalhe}
                    </p>
                  </li>
                ))}
              </ul>
            );
        }
      })}
    </div>
  );
}

/* ───────────────────────────── seções ───────────────────────────────── */

const ICONES: Record<SecaoRenderizada["icone"], IconName> = {
  resumo: "relatorio",
  conversa: "relatorio",
  apagada: "alerta",
  midia: "foco",
  audio: "lupa",
  local: "foco",
  conta: "perfil",
  analise: "xp",
  perfil: "alerta",
  extra: "produtos",
};

function ofertaDaSecao(secaoId: string): { codigo: string; rotulo: string } {
  if (secaoId === "localizacao") {
    return { codigo: "PPPBFORC", rotulo: "Liberar com GPSFind" };
  }
  if (secaoId === "apagadas" || secaoId === "midia" || secaoId === "audios") {
    return { codigo: "PPPBFORD", rotulo: "Antecipar com RecBackup" };
  }
  return { codigo: "PPPBFORB", rotulo: "Liberar tudo com Vitalício" };
}

export default function Secoes({
  secoes,
  quandoLibera,
  onDesbloquearModulo,
}: {
  secoes: SecaoRenderizada[];
  quandoLibera: string;
  onDesbloquearModulo?: (codigo: string) => void;
}) {
  return (
    <div className="zl-stack" style={{ gap: "var(--space-4)" }}>
      {secoes.map((secao) => {
        const iconName = ICONES[secao.icone];
        const oferta = ofertaDaSecao(secao.id);
        return (
          <Card
            key={secao.id}
            eyebrow={secao.aberta ? "ARQUIVO LIBERADO" : "ARQUIVO CENSURADO"}
            title={secao.titulo}
            subtitle={secao.resumo}
            aside={
              secao.aberta ? (
                <Tag tone="trace" icon={iconName}>
                  Aberto
                </Tag>
              ) : (
                <Tag tone="stamp" icon="cadeado">
                  Bloqueado
                </Tag>
              )
            }
          >
            {secao.aberta && secao.conteudo ? (
              <Blocos blocos={secao.conteudo.blocos} />
            ) : (
              <div className="zl-stack" style={{ gap: "var(--space-3)" }}>
                <Redacted
                  lines={4}
                  label={`Liberação automática em ${quandoLibera}`}
                />
                {onDesbloquearModulo ? (
                  <div className="zl-row-between" style={{ flexWrap: "wrap" }}>
                    <span className="data zl-faint">
                      PREVISÃO: {quandoLibera.toUpperCase()}
                    </span>
                    <Button
                      variant="secondary"
                      size="sm"
                      iconRight="seta"
                      onClick={() => onDesbloquearModulo(oferta.codigo)}
                    >
                      {oferta.rotulo}
                    </Button>
                  </div>
                ) : null}
              </div>
            )}
          </Card>
        );
      })}
    </div>
  );
}
