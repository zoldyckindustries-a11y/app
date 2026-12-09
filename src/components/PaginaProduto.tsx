"use client";

import Link from "next/link";
import type { AdicionalParaPainel, CodigoAdicional } from "@/lib/adicionais";
import {
  Button,
  Card,
  Icon,
  Logo,
  Redacted,
  Tag,
  type IconName,
} from "@/components/zl/ZapLensDS";
import PreviaInstaLens from "./PreviaInstaLens";
import PreviaTinderSearch from "./PreviaTinderSearch";

const ICONE_FERRAMENTA: Record<AdicionalParaPainel["icone"], IconName> = {
  vitalicio: "patente",
  gps: "foco",
  insta: "lupa",
  backup: "relatorio",
  tinder: "alerta",
  escudo: "cadeado",
  tela: "produtos",
};

function montarUrl(
  baseUrl: string,
  telefone: string,
  email: string
): string {
  try {
    const u = new URL(baseUrl);
    if (telefone && !u.searchParams.has("phone")) u.searchParams.set("phone", telefone);
    if (email && !u.searchParams.has("email")) u.searchParams.set("email", email);
    return u.toString();
  } catch {
    return baseUrl;
  }
}

function PreviaBloqueada({
  codigo,
  alvoTelefone,
}: {
  codigo: CodigoAdicional;
  alvoTelefone: string;
}) {
  if (codigo === "PPPBFORC") {
    return (
      <Card
        tone="paper"
        brackets
        eyebrow="GPSFIND · REGISTRO DE COORDENADAS"
        title="Rastreamento em tempo real"
        aside={
          <Tag tone="stamp" carimbo>
            Censurado
          </Tag>
        }
      >
        <p className="zl-typed" style={{ margin: 0 }}>
          Última parada registrada em <Redacted width="18ch" /> com permanência
          de <Redacted width="8ch" /> fora do trajeto habitual do alvo{" "}
          <strong>{alvoTelefone}</strong>.
        </p>
        <Redacted lines={3} label="Coordenadas e rotas bloqueadas · libere GPSFind" />
      </Card>
    );
  }

  if (codigo === "PPPBFORD") {
    return (
      <Card
        tone="paper"
        brackets
        eyebrow="RECBACKUP · ARQUIVOS OCULTOS"
        title="23 mídias e 11 áudios indexados"
        aside={
          <Tag tone="stamp" carimbo>
            Censurado
          </Tag>
        }
      >
        <p className="zl-typed" style={{ margin: 0 }}>
          Foram localizadas fotos de visualização única, vídeos removidos e
          gravações de voz anteriores à exclusão do aparelho.
        </p>
        <Redacted
          lines={4}
          label="Backup bruto criptografado · libere Recuperação de Backup"
        />
      </Card>
    );
  }

  if (codigo === "PPU38CQI9HC") {
    return (
      <Card
        tone="paper"
        brackets
        eyebrow="MODO INVISÍVEL · BLINDAGEM"
        title="Proteção anti-alerta"
        aside={
          <Tag tone="stamp" carimbo>
            Inativo
          </Tag>
        }
      >
        <p className="zl-typed" style={{ margin: 0 }}>
          Supressão de avisos de novo acesso Web, ocultamento de sincronização
          em segundo plano e máscara de sessão ativa no aparelho alvo.
        </p>
        <Redacted
          lines={3}
          label="Camada de camuflagem inativa · libere Proteção Anti-Alerta"
        />
      </Card>
    );
  }

  if (codigo === "CLONADORTELA") {
    return (
      <Card
        tone="paper"
        brackets
        eyebrow="ESPELHAMENTO AO VIVO · 1080P · 24MS"
        title="Transmissão da tela do aparelho"
        aside={
          <Tag tone="stamp" carimbo>
            Bloqueado
          </Tag>
        }
      >
        <p className="zl-typed" style={{ margin: 0 }}>
          Sessão pronta para espelhamento silencioso em tempo real de WhatsApp,
          Instagram, galeria e aplicativos abertos no aparelho{" "}
          <strong>{alvoTelefone}</strong>.
        </p>
        <Redacted
          lines={4}
          label="Feed de tela ao vivo bloqueado · libere App Clonador de Tela"
        />
      </Card>
    );
  }

  // PPPBFORB — Acesso Vitalício
  return (
    <Card
      tone="paper"
      brackets
      eyebrow="ACESSO IMEDIATO · 06 SEÇÕES PRONTAS"
      title="Liberação total do dossiê"
      aside={
        <Tag tone="stamp" carimbo>
          Aguardando
        </Tag>
      }
    >
      <p className="zl-typed" style={{ margin: 0 }}>
        Mensagens apagadas, mídia privada (1x), áudios interceptados,
        localização, contas vinculadas e análise comportamental para{" "}
        <strong>{alvoTelefone}</strong>.
      </p>
      <Redacted
        lines={3}
        label="Acesso vitalício + remoção imediata da espera de 7 dias"
      />
    </Card>
  );
}

export default function PaginaProduto({
  produto,
  alvoNome,
  alvoTelefoneFormatado,
  telefoneConta,
  emailConta,
}: {
  produto: AdicionalParaPainel;
  alvoNome: string;
  alvoTelefoneFormatado: string;
  telefoneConta: string;
  emailConta: string;
}) {
  const iconName = ICONE_FERRAMENTA[produto.icone];
  const hrefCheckout = montarUrl(produto.checkoutUrl, telefoneConta, emailConta);

  return (
    <div className="zl-app" style={{ paddingBottom: 96 }}>
      {/* Cabeçalho */}
      <header
        style={{
          position: "sticky",
          top: 0,
          zIndex: 30,
          background: "var(--surface-1)",
          borderBottom: "1px solid var(--line)",
        }}
      >
        <div
          className="zl-row-between"
          style={{
            maxWidth: 960,
            margin: "0 auto",
            padding: "10px var(--space-4)",
            width: "100%",
          }}
        >
          <div className="zl-row">
            <Link href="/relatorio" className="zl-btn zl-btn-secondary zl-btn-sm">
              Voltar
            </Link>
            <Logo size={20} />
          </div>

          {produto.adquirido ? (
            <Tag tone="trace" dot>
              Ativo
            </Tag>
          ) : (
            <Tag tone="stamp" icon="cadeado">
              Bloqueado
            </Tag>
          )}
        </div>
      </header>

      <main className="zl-main zl-section-stack">
        {/* Hero da ferramenta */}
        <Card
          tone="hero"
          brackets
          eyebrow={`FERRAMENTA SECRETA · ${produto.destaque.toUpperCase()}`}
          title={produto.titulo}
          titleAs="h1"
          subtitle={produto.subtitulo}
          aside={
            <span
              style={{
                width: 44,
                height: 44,
                borderRadius: "var(--radius-sm)",
                background: "var(--signal-soft)",
                border: "1px solid var(--line-strong)",
                display: "grid",
                placeItems: "center",
                flexShrink: 0,
              }}
            >
              <Icon name={iconName} size={22} color="var(--signal-ink)" />
            </span>
          }
        >
          <div
            className="zl-row-between"
            style={{
              flexWrap: "wrap",
              paddingTop: "var(--space-3)",
              borderTop: "1px solid var(--line)",
            }}
          >
            <span className="data zl-muted">
              ALVO: <strong style={{ color: "var(--ink)" }}>{alvoNome || "DOSSIÊ"}</strong> ·{" "}
              {alvoTelefoneFormatado}
            </span>
            <Tag tone="signal" icon="xp">
              Pronto para ativação
            </Tag>
          </div>
        </Card>

        {/* Pré-visualização interativa ou censurada */}
        <section className="zl-stack" style={{ gap: "var(--space-3)" }}>
          <div className="zl-row-between">
            <h2 className="title" style={{ margin: 0 }}>
              Pré-visualização do módulo
            </h2>
            <span className="eyebrow zl-faint">
              {produto.adquirido ? "LIBERADO" : "MODO PRÉVIA"}
            </span>
          </div>

          {produto.codigo === "PPPBFORF" ? (
            <PreviaInstaLens adquirido={produto.adquirido} />
          ) : produto.codigo === "PPPBFORI" ? (
            <PreviaTinderSearch adquirido={produto.adquirido} />
          ) : (
            <PreviaBloqueada
              codigo={produto.codigo}
              alvoTelefone={alvoTelefoneFormatado}
            />
          )}
        </section>

        {/* Benefícios */}
        <Card eyebrow="ESCOPO DO MÓDULO" title="O que você libera">
          <ul
            className="zl-stack"
            style={{
              listStyle: "none",
              padding: 0,
              margin: 0,
              gap: "var(--space-2)",
            }}
          >
            {produto.beneficios.map((b) => (
              <li key={b} className="zl-row body" style={{ alignItems: "flex-start" }}>
                <Icon name="check" size={15} color="var(--trace)" />
                <span>{b}</span>
              </li>
            ))}
          </ul>

          <div
            className="zl-row small zl-muted"
            style={{
              padding: "10px 12px",
              borderRadius: "var(--radius-sm)",
              background: "var(--surface-2)",
              border: "1px solid var(--line)",
            }}
          >
            <Icon name="xp" size={14} color="var(--signal-ink)" />
            <span>
              Ativação automática e imediata na sua conta assim que o pagamento for
              confirmado.
            </span>
          </div>
        </Card>
      </main>

      {/* Barra fixa inferior de checkout */}
      <div
        style={{
          position: "fixed",
          bottom: 0,
          left: 0,
          right: 0,
          zIndex: 40,
          background: "var(--surface-1)",
          borderTop: "1px solid var(--line-strong)",
          padding: "12px var(--space-4) calc(12px + env(safe-area-inset-bottom))",
        }}
      >
        <div
          className="zl-row-between"
          style={{ maxWidth: 960, margin: "0 auto", gap: "var(--space-4)" }}
        >
          {produto.adquirido ? (
            <Link
              href="/relatorio"
              className="zl-btn zl-btn-primary zl-btn-lg zl-btn-block"
            >
              Módulo ativo · Abrir no relatório
              <Icon name="seta" size={16} />
            </Link>
          ) : (
            <>
              <div>
                <div className="eyebrow zl-faint">PAGAMENTO ÚNICO</div>
                <div className="data-lg" style={{ color: "var(--ink)" }}>
                  {produto.preco}
                </div>
              </div>
              <Button
                as="a"
                href={hrefCheckout}
                target="_blank"
                rel="noopener noreferrer"
                variant="primary"
                size="lg"
                iconRight="seta"
              >
                Liberar acesso
              </Button>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
