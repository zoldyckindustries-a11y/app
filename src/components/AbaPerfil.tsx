"use client";

import { useEffect, useState } from "react";
import { NIVEIS, type EstadoGamificacao } from "@/lib/gamificacao-tipos";
import {
  AgentId,
  Button,
  Card,
  Icon,
  Tag,
  XPMeter,
  fmtBR,
  pad2,
} from "@/components/zl/ZapLensDS";
import type { AbaAtiva } from "./AbaInicio";

function formatarTelefone(digitos: string): string {
  const d = (digitos ?? "").replace(/\D/g, "");
  if (d.length === 11)
    return `(${d.slice(0, 2)}) ${d.slice(2, 3)} ${d.slice(3, 7)}-${d.slice(7)}`;
  if (d.length === 10)
    return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return d;
}

export default function AbaPerfil({
  nome,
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
  inicial?: string;
  telefoneConta: string;
  emailConta: string;
  codigoAcesso: string;
  criadoEmTexto: string;
  completo: boolean;
  demo?: boolean;
  gamificacao: EstadoGamificacao;
  onNavegar: (aba: AbaAtiva) => void;
}) {
  const [tema, setTema] = useState<"noturno" | "papel">("noturno");
  const { nivel } = gamificacao;

  useEffect(() => {
    const atual = document.documentElement.getAttribute("data-theme");
    if (atual === "papel" || atual === "noturno") {
      setTema(atual);
    }
  }, []);

  function alternarTema(novo: "noturno" | "papel") {
    setTema(novo);
    document.documentElement.setAttribute("data-theme", novo);
    try {
      localStorage.setItem("zl-theme", novo);
    } catch {
      // ignora em navegação privada
    }
  }

  return (
    <div className="zl-section-stack">
      {/* Ficha do Agente */}
      <Card
        tone="hero"
        brackets
        eyebrow={`FICHA DO AGENTE · NV.${pad2(nivel.nivel)}`}
        aside={
          <Tag tone="trace" dot>
            {completo ? "Acesso completo" : "Em andamento"}
          </Tag>
        }
      >
        <AgentId
          name={nome || nivel.titulo}
          meta={`${nivel.titulo} · ${fmtBR(nivel.xpTotal)} XP`}
          online
        />
        <XPMeter
          level={nivel.nivel}
          rank={nivel.titulo}
          xp={nivel.xpTotal}
          nextXp={nivel.xpProximoNivel ?? nivel.xpTotal}
          nextRank={nivel.proximoTitulo ?? undefined}
        />
      </Card>

      {/* Aparência: Noturno / Papel */}
      <Card
        eyebrow="INTERFACE"
        title="Tema do dossiê"
        subtitle="Escolha entre mesa escura (Noturno) ou folha manila (Papel)."
      >
        <div className="zl-row" style={{ gap: "var(--space-2)" }}>
          <Button
            variant={tema === "noturno" ? "primary" : "secondary"}
            size="md"
            icon={tema === "noturno" ? "check" : undefined}
            onClick={() => alternarTema("noturno")}
          >
            Noturno
          </Button>
          <Button
            variant={tema === "papel" ? "primary" : "secondary"}
            size="md"
            icon={tema === "papel" ? "check" : undefined}
            onClick={() => alternarTema("papel")}
          >
            Papel
          </Button>
        </div>
      </Card>

      {/* Patentes e evolução */}
      <Card
        eyebrow="CARREIRA"
        title="Evolução de patentes"
        aside={
          <Button
            variant="ghost"
            size="sm"
            iconRight="seta"
            onClick={() => onNavegar("missoes")}
          >
            Missões
          </Button>
        }
      >
        <div className="zl-stack" style={{ gap: "var(--space-2)" }}>
          {NIVEIS.map((n) => {
            const alcancado = nivel.nivel >= n.nivel;
            return (
              <div
                key={n.nivel}
                className="zl-row-between"
                style={{
                  padding: "8px 10px",
                  borderRadius: "var(--radius-sm)",
                  background: alcancado ? "var(--surface-2)" : "transparent",
                  border: alcancado
                    ? "1px solid var(--line)"
                    : "1px dashed var(--line)",
                  opacity: alcancado ? 1 : 0.65,
                }}
              >
                <span className="zl-row small">
                  <Icon
                    name={alcancado ? "check" : "cadeado"}
                    size={14}
                    color={alcancado ? "var(--trace)" : "var(--ink-faint)"}
                  />
                  <span
                    className="data"
                    style={{
                      color: alcancado ? "var(--signal-ink)" : "var(--ink-faint)",
                    }}
                  >
                    NV.{pad2(n.nivel)}
                  </span>
                  <span className={alcancado ? "body-strong" : "zl-muted"}>
                    {n.titulo}
                  </span>
                </span>
                <span className="data zl-faint">{fmtBR(n.minXp)} XP</span>
              </div>
            );
          })}
        </div>
      </Card>

      {/* Regras e Credenciais */}
      <Card eyebrow="CONTA E SEGURANÇA" title="Credenciais do agente">
        <dl
          className="zl-stack"
          style={{ gap: "var(--space-2)", margin: 0 }}
        >
          {emailConta ? (
            <div className="zl-row-between">
              <dt className="eyebrow zl-faint">E-MAIL</dt>
              <dd className="data" style={{ margin: 0, color: "var(--ink)" }}>
                {emailConta}
              </dd>
            </div>
          ) : null}
          {telefoneConta ? (
            <div className="zl-row-between">
              <dt className="eyebrow zl-faint">TELEFONE</dt>
              <dd className="data" style={{ margin: 0, color: "var(--ink)" }}>
                {formatarTelefone(telefoneConta)}
              </dd>
            </div>
          ) : null}
          {codigoAcesso ? (
            <div className="zl-row-between">
              <dt className="eyebrow zl-faint">CÓDIGO DE ACESSO</dt>
              <dd
                className="data"
                style={{
                  margin: 0,
                  color: "var(--signal-ink)",
                  letterSpacing: "0.2em",
                }}
              >
                {codigoAcesso}
              </dd>
            </div>
          ) : null}
          <div className="zl-row-between">
            <dt className="eyebrow zl-faint">ABERTURA DO CASO</dt>
            <dd className="data zl-muted" style={{ margin: 0 }}>
              {criadoEmTexto}
            </dd>
          </div>
          <div className="zl-row-between">
            <dt className="eyebrow zl-faint">LIBERAÇÃO PROGRESSIVA</dt>
            <dd style={{ margin: 0 }}>
              <Tag tone={completo ? "trace" : "signal"}>
                {completo ? "Concluída" : "Ativa · 7 dias"}
              </Tag>
            </dd>
          </div>
        </dl>

        <div
          className="zl-row-between"
          style={{
            borderTop: "1px solid var(--line)",
            paddingTop: "var(--space-3)",
            flexWrap: "wrap",
          }}
        >
          <Button
            variant="secondary"
            size="md"
            icon="loja"
            onClick={() => onNavegar("loja")}
          >
            Minhas compras
          </Button>

          {!demo ? (
            <form action="/api/sair" method="post">
              <Button type="submit" variant="danger" size="md">
                Encerrar sessão
              </Button>
            </form>
          ) : null}
        </div>
      </Card>
    </div>
  );
}
