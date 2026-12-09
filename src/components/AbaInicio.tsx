"use client";

import { useState } from "react";
import type { AdicionalParaPainel } from "@/lib/adicionais";
import type { DiaJornada, EstadoGamificacao } from "@/lib/gamificacao-tipos";
import type { Liberacao } from "@/lib/liberacao";
import {
  AgentId,
  Button,
  Card,
  CaseTimeline,
  Icon,
  MissionItem,
  QuickTile,
  Redacted,
  Tag,
  UnlockCard,
  XPMeter,
  fmtBR,
  pad2,
  type IconName,
} from "@/components/zl/ZapLensDS";
import Contagem from "./Contagem";
import RedesSociaisStack from "./RedesSociaisStack";

export type AbaAtiva = "inicio" | "relatorio" | "missoes" | "loja" | "perfil";

const ICONE_FERRAMENTA: Record<AdicionalParaPainel["icone"], IconName> = {
  vitalicio: "patente",
  gps: "foco",
  insta: "lupa",
  backup: "relatorio",
  tinder: "alerta",
  escudo: "cadeado",
  tela: "produtos",
};

export default function AbaInicio({
  nome,
  protocolo,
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
  inicial?: string;
  protocolo: string;
  alvoTelefoneFormatado: string;
  liberacao: Liberacao;
  quandoLibera: string;
  jornada: { diaAtual: number; dias: DiaJornada[] };
  gamificacao: EstadoGamificacao;
  adicionais: AdicionalParaPainel[];
  onNavegar: (aba: AbaAtiva) => void;
  onAbrirProduto: (slug: string) => void;
  onAbrirAntecipacao: () => void;
}) {
  const [mostrarDetalhesJornada, setMostrarDetalhesJornada] = useState(false);

  const { nivel } = gamificacao;
  const adquiridosCount = adicionais.filter((a) => a.adquirido).length;
  const missoesProntas = gamificacao.missoes.filter(
    (m) => m.concluida && !m.resgatada
  ).length;

  const timelineDays = jornada.dias.map((d) => ({
    day: d.dia,
    state: (
      d.status === "concluido"
        ? "done"
        : d.status === "disponivel"
          ? "current"
          : "locked"
    ) as "done" | "current" | "locked",
  }));

  const primeiroNaoAdquirido = adicionais.find((a) => !a.adquirido)?.slug;
  const missoesHoje = gamificacao.missoes.slice(0, 3);
  const protocoloLimpo = protocolo.replace(/^#/, "");

  return (
    <div className="zl-stack">
      {/* Identificação do Agente */}
      <div className="zl-row-between">
        <button
          type="button"
          onClick={() => onNavegar("perfil")}
          style={{
            background: "transparent",
            border: 0,
            padding: 0,
            textAlign: "left",
            cursor: "pointer",
            minWidth: 0,
          }}
        >
          <AgentId
            name={`Olá, ${nome || "Investigador"}`}
            meta={`Online · Agente NV.${pad2(nivel.nivel)} · ${fmtBR(nivel.xpTotal)} XP`}
            online
          />
        </button>

        <Button
          variant="secondary"
          size="md"
          icon="alerta"
          aria-label="Notificações e missões"
          onClick={() => onNavegar("missoes")}
        >
          {missoesProntas > 0 ? pad2(missoesProntas) : undefined}
        </Button>
      </div>

      {/* Hero: Caso em andamento */}
      <Card
        tone="hero"
        brackets
        eyebrow={`CASO #${protocoloLimpo} · EM ANDAMENTO`}
        title="Sua investigação continua."
        titleAs="h1"
        subtitle={`Alvo sincronizado ${alvoTelefoneFormatado}. Complete missões, acumule XP e libere arquivos sigilosos.`}
      >
        <XPMeter
          level={nivel.nivel}
          rank={nivel.titulo}
          xp={nivel.xpTotal}
          nextXp={nivel.xpProximoNivel ?? nivel.xpTotal}
          nextRank={nivel.proximoTitulo ?? undefined}
        />

        <div className="zl-row" style={{ flexWrap: "wrap" }}>
          <Button
            variant="primary"
            size="lg"
            iconRight="seta"
            onClick={() => onNavegar("relatorio")}
          >
            Explorar prévia
          </Button>
          <Button
            variant="secondary"
            size="lg"
            onClick={() => onNavegar("missoes")}
          >
            Ver missões
          </Button>
        </div>
      </Card>

      {/* Jornada de 7 dias */}
      <Card
        eyebrow="ROTINA DO AGENTE"
        title="Jornada de 7 dias"
        aside={
          <div className="zl-row">
            {!liberacao.completo ? (
              <Button
                variant="secondary"
                size="sm"
                icon="xp"
                onClick={onAbrirAntecipacao}
              >
                Antecipar
              </Button>
            ) : (
              <Tag tone="trace" dot>
                Concluída
              </Tag>
            )}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setMostrarDetalhesJornada((v) => !v)}
            >
              {mostrarDetalhesJornada ? "Recolher" : "Ver todos"}
            </Button>
          </div>
        }
      >
        <CaseTimeline
          days={timelineDays}
          onDayClick={(day) => {
            const alvo = jornada.dias.find((d) => d.dia === day);
            if (!alvo) return;
            if (alvo.status === "bloqueado" || (!liberacao.completo && alvo.status !== "concluido")) {
              onAbrirAntecipacao();
            } else {
              setMostrarDetalhesJornada(true);
            }
          }}
        />

        {mostrarDetalhesJornada ? (
          <div
            className="zl-stack"
            style={{
              borderTop: "1px solid var(--line)",
              paddingTop: "var(--space-4)",
              gap: "var(--space-3)",
            }}
          >
            {!liberacao.completo ? (
              <div
                onClick={onAbrirAntecipacao}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") onAbrirAntecipacao();
                }}
                style={{ cursor: "pointer" }}
              >
                <Contagem liberaEm={liberacao.liberaEm} />
                <p
                  className="data zl-muted"
                  style={{ margin: "8px 0 0", textAlign: "center" }}
                >
                  Liberação completa em {quandoLibera} ·{" "}
                  <span style={{ color: "var(--signal-ink)", textDecoration: "underline" }}>
                    Antecipar agora
                  </span>
                </p>
              </div>
            ) : null}

            <div className="zl-stack" style={{ gap: "var(--space-2)" }}>
              {jornada.dias.map((d) => {
                const atual = d.status === "disponivel";
                const concluido = d.status === "concluido";
                const bloqueado = d.status === "bloqueado";
                return (
                  <div
                    key={d.dia}
                    onClick={() => {
                      if (bloqueado) onAbrirAntecipacao();
                    }}
                    style={{
                      padding: "10px 12px",
                      borderRadius: "var(--radius-sm)",
                      background: atual ? "var(--signal-soft)" : "var(--surface-2)",
                      border: atual
                        ? "1px solid var(--signal-ink)"
                        : "1px solid var(--line)",
                      cursor: bloqueado ? "pointer" : "default",
                      opacity: bloqueado ? 0.78 : 1,
                    }}
                  >
                    <div className="zl-row-between">
                      <span className="zl-row body-strong">
                        <Icon
                          name={concluido ? "check" : atual ? "xp" : "cadeado"}
                          size={14}
                          color={
                            concluido
                              ? "var(--trace)"
                              : atual
                                ? "var(--signal-ink)"
                                : "var(--ink-faint)"
                          }
                        />
                        <span>
                          D{d.dia} — {d.titulo}
                        </span>
                      </span>
                      <span
                        className="data"
                        style={{
                          color: bloqueado ? "var(--signal-ink)" : "var(--ink-muted)",
                        }}
                      >
                        {bloqueado ? "Antecipar" : `+${d.recompensaXp} XP`}
                      </span>
                    </div>
                    <p
                      className="small zl-muted"
                      style={{ margin: "4px 0 0 22px" }}
                    >
                      {d.entrega}
                    </p>
                  </div>
                );
              })}
            </div>
          </div>
        ) : null}
      </Card>

      {/* Acesso rápido */}
      <section className="zl-stack" style={{ gap: "var(--space-3)" }}>
        <div className="zl-row-between">
          <h2 className="title" style={{ margin: 0 }}>
            Acesso rápido
          </h2>
          <span className="eyebrow zl-faint">04 ATALHOS</span>
        </div>
        <div className="zl-grid-tiles">
          <QuickTile
            icon="relatorio"
            label="Relatório"
            index="01"
            onClick={() => onNavegar("relatorio")}
          />
          <QuickTile
            icon="produtos"
            label="Produtos"
            index="02"
            onClick={() => onNavegar("loja")}
          />
          <QuickTile
            icon="missoes"
            label="Missões"
            index="03"
            badge={missoesProntas > 0 ? pad2(missoesProntas) : undefined}
            onClick={() => onNavegar("missoes")}
          />
          <QuickTile
            icon="loja"
            label="Loja"
            index="04"
            onClick={() => onNavegar("loja")}
          />
        </div>
      </section>

      {/* Prévia do Dossiê em papel manila */}
      <Card
        tone="paper"
        brackets
        eyebrow={`ARQUIVO #${protocoloLimpo} · PRÉVIA`}
        title="Relatório preliminar"
        aside={
          <Tag tone="stamp" carimbo>
            Confidencial
          </Tag>
        }
      >
        <p className="zl-typed" style={{ margin: 0 }}>
          Alvo identificado em <Redacted width="14ch" /> com atividade registrada em{" "}
          <strong>{alvoTelefoneFormatado}</strong>. Foram indexadas conversas
          arquivadas, mídias e registros de acesso nos últimos 7 dias.
        </p>

        {!liberacao.completo ? (
          <Redacted
            lines={3}
            label={`Anexo completo libera em ${quandoLibera}`}
          />
        ) : null}

        <div className="zl-row">
          <Button
            variant="secondary"
            size="sm"
            iconRight="seta"
            onClick={() => onNavegar("relatorio")}
          >
            Abrir relatório
          </Button>
        </div>
      </Card>

      {/* Ferramentas Secretas (sem preços na inicial, botão Acessar -> /ferramentas/[slug]) */}
      <section className="zl-stack" style={{ gap: "var(--space-3)" }}>
        <div className="zl-row-between" style={{ alignItems: "flex-end" }}>
          <div>
            <div className="eyebrow zl-faint">
              ARQUIVO · {adquiridosCount}/{adicionais.length} ATIVOS
            </div>
            <h2 className="title" style={{ margin: "4px 0 0" }}>
              Ferramentas secretas
            </h2>
          </div>
          <Button
            variant="ghost"
            size="sm"
            iconRight="seta"
            onClick={() => onNavegar("loja")}
          >
            Ver todas
          </Button>
        </div>

        {/* Barra de redes e apps integrados */}
        <div
          className="zl-row-between"
          style={{
            padding: "10px var(--space-4)",
            borderRadius: "var(--radius-md)",
            background: "var(--surface-1)",
            border: "1px solid var(--line)",
          }}
        >
          <RedesSociaisStack />
          <div style={{ textAlign: "right" }}>
            <div className="data" style={{ color: "var(--ink)" }}>
              +6 REDES E APPS
            </div>
            <div className="small zl-faint">Varredura integrada</div>
          </div>
        </div>

        <div className="zl-stack" style={{ gap: "var(--space-3)" }}>
          {adicionais.map((item) => (
            <UnlockCard
              key={item.slug}
              layout="stack"
              icon={ICONE_FERRAMENTA[item.icone]}
              title={item.titulo.split("|")[0].trim()}
              subtitle={item.subtitulo}
              tag={item.adquirido ? "Ativo" : item.destaque}
              cta="Acessar"
              highlight={!item.adquirido && item.slug === primeiroNaoAdquirido}
              onAction={() => onAbrirProduto(item.slug)}
            />
          ))}
        </div>
      </section>

      {/* Missões de hoje */}
      <Card
        eyebrow="OBJETIVOS ATIVOS"
        title="Missões de hoje"
        aside={
          <Button
            variant="ghost"
            size="sm"
            iconRight="seta"
            onClick={() => onNavegar("missoes")}
          >
            Todas
          </Button>
        }
      >
        <div className="zl-stack" style={{ gap: "var(--space-2)" }}>
          {missoesHoje.map((m) => (
            <MissionItem
              key={m.id}
              title={m.titulo}
              xp={m.recompensaXp}
              progress={m.progresso}
              total={m.meta}
              status={
                m.resgatada
                  ? "done"
                  : m.concluida
                    ? "active"
                    : "active"
              }
              onClick={() => onNavegar("missoes")}
            />
          ))}
        </div>
      </Card>
    </div>
  );
}
