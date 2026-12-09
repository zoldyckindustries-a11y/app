"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { AdicionalParaPainel } from "@/lib/adicionais";
import type {
  DefinicaoConquista,
  DiaJornada,
  EstadoGamificacao,
  ResultadoAcaoGamificacao,
} from "@/lib/gamificacao-tipos";
import type { Liberacao } from "@/lib/liberacao";
import type { SecaoRenderizada, Totais } from "@/lib/relatorio";
import {
  Brackets,
  Button,
  Card,
  Icon,
  Logo,
  RankChip,
  TabBar,
  Tag,
  TopNav,
  fmtBR,
  pad2,
  type IconName,
} from "@/components/zl/ZapLensDS";
import AbaInicio, { type AbaAtiva } from "./AbaInicio";
import AbaMissoes from "./AbaMissoes";
import AbaPerfil from "./AbaPerfil";
import AcoesDossie from "./AcoesDossie";
import CentralProdutos from "./CentralProdutos";
import ModalAcessoAntecipado from "./ModalAcessoAntecipado";
import Secoes from "./Secoes";

interface ToastRecompensa {
  id: number;
  titulo: string;
  detalhe: string;
}

interface ModalLevelUp {
  nivel: number;
  titulo: string;
  xpGanho: number;
}

const BARRAS_SEMANA = [
  { dia: "SEG", altura: 42 },
  { dia: "TER", altura: 68 },
  { dia: "QUA", altura: 55 },
  { dia: "QUI", altura: 82 },
  { dia: "SEX", altura: 94 },
  { dia: "SÁB", altura: 74 },
  { dia: "DOM", altura: 88 },
];

export default function PlataformaZapLens({
  nome,
  inicial,
  telefoneConta,
  emailConta,
  codigoAcesso,
  alvoTelefoneFormatado,
  protocolo,
  dataCurta,
  dataCompleta,
  quandoLibera,
  demo,
  liberacao,
  jornada,
  secoes,
  totais,
  adicionais,
  fallbackUrl,
  checkoutAntecipacao,
  precoAntecipacao,
  gamificacaoInicial,
  xpInicialGanho,
  novasConquistasIniciais,
}: {
  nome: string;
  inicial: string;
  telefoneConta: string;
  emailConta: string;
  codigoAcesso: string;
  alvoTelefoneFormatado: string;
  protocolo: string;
  dataCurta: string;
  dataCompleta: string;
  quandoLibera: string;
  demo?: boolean;
  liberacao: Liberacao;
  jornada: { diaAtual: number; dias: DiaJornada[] };
  secoes: SecaoRenderizada[];
  totais: Totais;
  adicionais: AdicionalParaPainel[];
  fallbackUrl: string;
  checkoutAntecipacao: string;
  precoAntecipacao: string;
  gamificacaoInicial: EstadoGamificacao;
  xpInicialGanho: number;
  novasConquistasIniciais: DefinicaoConquista[];
}) {
  const router = useRouter();
  const [aba, setAba] = useState<AbaAtiva>("inicio");
  const [filtroSecao, setFiltroSecao] = useState<string>("geral");
  const [antecipacaoAberta, setAntecipacaoAberta] = useState(false);
  const [gamificacao, setGamificacao] =
    useState<EstadoGamificacao>(gamificacaoInicial);
  const [resgatandoId, setResgatandoId] = useState<string | null>(null);
  const [levelUpModal, setLevelUpModal] = useState<ModalLevelUp | null>(null);
  const [toasts, setToasts] = useState<ToastRecompensa[]>(() => {
    const iniciais: ToastRecompensa[] = [];
    if (xpInicialGanho > 0) {
      iniciais.push({
        id: 1,
        titulo: `+${fmtBR(xpInicialGanho)} XP registrados`,
        detalhe: "Check-in e progresso da jornada atualizados.",
      });
    }
    if (novasConquistasIniciais.length > 0) {
      iniciais.push({
        id: 2,
        titulo: `Insígnia: ${novasConquistasIniciais[0].titulo}`,
        detalhe: novasConquistasIniciais[0].descricao,
      });
    }
    return iniciais;
  });

  function trocarAba(nova: AbaAtiva) {
    setAba(nova);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }

  function adicionarToast(titulo: string, detalhe: string) {
    const id = Date.now() + Math.random();
    setToasts((prev) => [...prev.slice(-2), { id, titulo, detalhe }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4200);
  }

  async function registrarAcao(
    acao: "explorar_secao" | "conhecer_modulo" | "resgatar_missao",
    alvo: string
  ) {
    if (acao === "resgatar_missao") setResgatandoId(alvo);
    try {
      const r = await fetch("/api/gamificacao", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ acao, alvo }),
      });
      if (!r.ok) return;
      const res = (await r.json()) as ResultadoAcaoGamificacao;
      setGamificacao(res.estado);

      if (res.subiuNivel) {
        setLevelUpModal({
          nivel: res.estado.nivel.nivel,
          titulo: res.estado.nivel.titulo,
          xpGanho: res.xpGanho,
        });
      } else if (res.xpGanho > 0) {
        adicionarToast(
          `+${fmtBR(res.xpGanho)} XP adicionados`,
          acao === "resgatar_missao"
            ? "Recompensa da missão resgatada."
            : "Progresso salvo na ficha do agente."
        );
      }
      for (const c of res.novasConquistas) {
        adicionarToast(`Insígnia desbloqueada: ${c.titulo}`, c.descricao);
      }
    } finally {
      if (acao === "resgatar_missao") setResgatandoId(null);
    }
  }

  const missoesProntas = gamificacao.missoes.filter(
    (m) => m.concluida && !m.resgatada
  ).length;

  const navItems: {
    id: AbaAtiva;
    icon: IconName;
    label: string;
    badge?: number;
  }[] = [
    { id: "inicio", icon: "inicio", label: "Início" },
    { id: "relatorio", icon: "relatorio", label: "Relatório" },
    {
      id: "missoes",
      icon: "missoes",
      label: "Missões",
      badge: missoesProntas > 0 ? missoesProntas : undefined,
    },
    { id: "loja", icon: "loja", label: "Loja" },
    { id: "perfil", icon: "perfil", label: "Perfil" },
  ];

  const cartoesPlacar: {
    valor: number;
    rotulo: string;
    icon: IconName;
    destaque?: boolean;
  }[] = [
    { valor: totais.mensagens, rotulo: "CONVERSAS", icon: "relatorio" },
    {
      valor: totais.recuperadas,
      rotulo: "APAGADAS",
      icon: "alerta",
      destaque: true,
    },
    { valor: totais.midias, rotulo: "MÍDIAS", icon: "foco" },
    { valor: totais.audios, rotulo: "ÁUDIOS", icon: "lupa" },
  ];

  const secoesExibidas =
    filtroSecao === "geral"
      ? secoes
      : secoes.filter((s) => s.id === filtroSecao);

  const protocoloLimpo = protocolo.replace(/^#/, "");

  return (
    <div className="zl-app">
      {/* Navegação Desktop (>= 720px) */}
      <div className="zl-desktop-nav">
        <TopNav
          items={navItems}
          active={aba}
          level={gamificacao.nivel.nivel}
          xp={gamificacao.nivel.xpTotal}
          onSelect={(id) => trocarAba(id as AbaAtiva)}
          onRankClick={() => trocarAba("perfil")}
        />
      </div>

      {/* Barra Superior Mobile (< 720px) */}
      <header className="zl-mobile-bar">
        <button
          type="button"
          onClick={() => trocarAba("inicio")}
          style={{
            background: "transparent",
            border: 0,
            padding: 0,
            cursor: "pointer",
            display: "flex",
            alignItems: "center",
          }}
        >
          <Logo size={22} />
        </button>

        <RankChip
          level={gamificacao.nivel.nivel}
          xp={gamificacao.nivel.xpTotal}
          onClick={() => trocarAba("perfil")}
        />
      </header>

      {/* Toasts de recompensa */}
      {toasts.length > 0 ? (
        <div aria-live="polite" className="zl-toast-wrap">
          {toasts.map((t) => (
            <div key={t.id} className="zl-toast">
              <span
                style={{
                  width: 30,
                  height: 30,
                  borderRadius: "var(--radius-sm)",
                  background: "var(--signal-soft)",
                  color: "var(--signal-ink)",
                  display: "grid",
                  placeItems: "center",
                  flexShrink: 0,
                }}
              >
                <Icon name="xp" size={16} />
              </span>
              <div style={{ minWidth: 0 }}>
                <div className="body-strong">{t.titulo}</div>
                <div className="small zl-muted">{t.detalhe}</div>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      {/* Conteúdo Principal */}
      <main key={aba} className="zl-main">
        {demo ? (
          <div
            className="small zl-muted"
            style={{
              marginBottom: "var(--space-4)",
              padding: "10px 12px",
              borderRadius: "var(--radius-sm)",
              background: "var(--surface-1)",
              border: "1px dashed var(--line-strong)",
            }}
          >
            <strong style={{ color: "var(--ink)" }}>
              Modo demonstração local.
            </strong>{" "}
            Configuração em <span className="zl-mono">src/lib/dev.ts</span>.
          </div>
        ) : null}

        {aba === "inicio" ? (
          <AbaInicio
            nome={nome}
            inicial={inicial}
            protocolo={protocolo}
            alvoTelefoneFormatado={alvoTelefoneFormatado}
            liberacao={liberacao}
            quandoLibera={quandoLibera}
            jornada={jornada}
            gamificacao={gamificacao}
            adicionais={adicionais}
            onNavegar={trocarAba}
            onAbrirProduto={(slug) => {
              router.push(`/ferramentas/${slug}`);
            }}
            onAbrirAntecipacao={() => setAntecipacaoAberta(true)}
          />
        ) : null}

        {aba === "relatorio" ? (
          <div className="zl-stack">
            {/* Cabeçalho do Relatório em folha de dossiê */}
            <Card
              tone="paper"
              brackets
              eyebrow={`DOSSIÊ #${protocoloLimpo} · ALVO MONITORADO`}
              title={nome || "Relatório de investigação"}
              titleAs="h1"
              subtitle={`Linha analisada ${alvoTelefoneFormatado} · integridade 98,6%`}
              aside={
                <Tag tone="stamp" carimbo>
                  Confidencial
                </Tag>
              }
            >
              <AcoesDossie ultimaSincronizacaoInicial={dataCurta} />
            </Card>

            {/* Filtro de Seções */}
            <nav aria-label="Seções do relatório" className="zl-chips">
              <button
                type="button"
                onClick={() => setFiltroSecao("geral")}
                className="zl-chip"
                data-active={filtroSecao === "geral"}
              >
                Geral
              </button>
              {secoes.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => {
                    setFiltroSecao(s.id);
                    if (s.aberta) registrarAcao("explorar_secao", s.id);
                  }}
                  className="zl-chip"
                  data-active={filtroSecao === s.id}
                >
                  {s.aberta ? null : <Icon name="cadeado" size={12} />}
                  {s.curto}
                </button>
              ))}
            </nav>

            {/* 4 Tiles de Telemetria */}
            <dl
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(4, 1fr)",
                gap: "var(--space-2)",
                margin: 0,
              }}
            >
              {cartoesPlacar.map((c) => (
                <div
                  key={c.rotulo}
                  style={{
                    background: "var(--surface-1)",
                    border: "1px solid var(--line)",
                    borderRadius: "var(--radius-md)",
                    padding: "var(--space-3) var(--space-2)",
                    display: "grid",
                    gap: 4,
                    justifyItems: "start",
                  }}
                >
                  <Icon
                    name={c.icon}
                    size={15}
                    color={c.destaque ? "var(--stamp)" : "var(--signal-ink)"}
                  />
                  <dd
                    className="data-lg"
                    style={{
                      margin: "4px 0 0",
                      color: c.destaque ? "var(--stamp)" : "var(--ink)",
                    }}
                  >
                    {pad2(c.valor)}
                  </dd>
                  <dt className="eyebrow zl-faint" style={{ fontSize: 9.5 }}>
                    {c.rotulo}
                  </dt>
                </div>
              ))}
            </dl>

            {/* Gráfico de Barras "Atividade nos últimos 7 dias" */}
            {filtroSecao === "geral" ? (
              <Card
                eyebrow="TELEMETRIA · ÚLTIMOS 7 DIAS"
                title="Estatísticas de acesso"
                aside={
                  <Tag tone="signal" icon="xp">
                    +24%
                  </Tag>
                }
              >
                <div
                  style={{
                    display: "grid",
                    gridTemplateColumns: "repeat(7, 1fr)",
                    gap: "var(--space-2)",
                    alignItems: "end",
                    height: 112,
                    paddingTop: "var(--space-2)",
                  }}
                >
                  {BARRAS_SEMANA.map((b) => (
                    <div
                      key={b.dia}
                      style={{
                        display: "flex",
                        flexDirection: "column",
                        alignItems: "center",
                        gap: 6,
                        height: "100%",
                      }}
                    >
                      <div
                        style={{
                          flex: 1,
                          width: "100%",
                          display: "flex",
                          alignItems: "flex-end",
                          justifyContent: "center",
                        }}
                      >
                        <div
                          style={{
                            width: "100%",
                            maxWidth: 18,
                            height: `${b.altura}%`,
                            borderRadius: "2px 2px 0 0",
                            background:
                              b.altura >= 85
                                ? "var(--signal)"
                                : "var(--surface-3)",
                            border:
                              b.altura >= 85
                                ? "1px solid var(--signal)"
                                : "1px solid var(--line-strong)",
                          }}
                        />
                      </div>
                      <span className="eyebrow zl-faint" style={{ fontSize: 9.5 }}>
                        {b.dia}
                      </span>
                    </div>
                  ))}
                </div>
              </Card>
            ) : null}

            {/* Seções detalhadas do dossiê */}
            <Secoes
              secoes={secoesExibidas}
              quandoLibera={quandoLibera}
              onDesbloquearModulo={(codigo) => {
                const alvo = adicionais.find((a) => a.codigo === codigo);
                router.push(alvo ? `/ferramentas/${alvo.slug}` : "/relatorio");
              }}
            />
          </div>
        ) : null}

        {aba === "missoes" ? (
          <AbaMissoes
            gamificacao={gamificacao}
            resgatandoId={resgatandoId}
            onResgatarMissao={(id) => registrarAcao("resgatar_missao", id)}
          />
        ) : null}

        {aba === "loja" ? (
          <CentralProdutos
            itens={adicionais}
            fallbackUrl={fallbackUrl}
            telefone={telefoneConta}
            email={emailConta}
            completo={liberacao.completo}
            onInspecionarModulo={(codigo) =>
              registrarAcao("conhecer_modulo", codigo)
            }
            onAbrirRelatorio={() => trocarAba("relatorio")}
          />
        ) : null}

        {aba === "perfil" ? (
          <AbaPerfil
            nome={nome}
            inicial={inicial}
            telefoneConta={telefoneConta}
            emailConta={emailConta}
            codigoAcesso={codigoAcesso}
            criadoEmTexto={dataCompleta}
            completo={liberacao.completo}
            demo={demo}
            gamificacao={gamificacao}
            onNavegar={trocarAba}
          />
        ) : null}
      </main>

      {/* Modal de Acesso Antecipado + Acesso Vitalício */}
      <ModalAcessoAntecipado
        aberto={antecipacaoAberta}
        onFechar={() => setAntecipacaoAberta(false)}
        checkoutUrl={checkoutAntecipacao}
        fallbackUrl={fallbackUrl}
        preco={precoAntecipacao}
        telefone={telefoneConta}
        email={emailConta}
        diasRestantes={liberacao.dias}
      />

      {/* Modal de Promoção de Patente (Level Up) */}
      {levelUpModal ? (
        <div
          className="zl-modal-scrim"
          role="dialog"
          aria-modal="true"
          aria-label="Patente promovida"
          onClick={() => setLevelUpModal(null)}
        >
          <div
            className="zl-modal-sheet"
            style={{ position: "relative", padding: "var(--space-6)", textAlign: "center" }}
            onClick={(e) => e.stopPropagation()}
          >
            <Brackets color="var(--signal-ink)" size={12} />

            <div style={{ display: "grid", gap: "var(--space-3)", justifyItems: "center" }}>
              <Tag tone="signal" carimbo>
                Promovido
              </Tag>

              <div className="display-xl zl-cond" style={{ color: "var(--signal-ink)" }}>
                NV.{pad2(levelUpModal.nivel)}
              </div>

              <div>
                <h2 className="title" style={{ margin: 0 }}>
                  {levelUpModal.titulo}
                </h2>
                <p className="small zl-muted" style={{ margin: "6px 0 0" }}>
                  Nova patente registrada na sua ficha. Você ganhou{" "}
                  <span className="data" style={{ color: "var(--signal-ink)" }}>
                    +{fmtBR(levelUpModal.xpGanho)} XP
                  </span>
                  .
                </p>
              </div>

              <Button
                variant="primary"
                size="lg"
                block
                iconRight="seta"
                onClick={() => setLevelUpModal(null)}
              >
                Continuar investigação
              </Button>
            </div>
          </div>
        </div>
      ) : null}

      {/* Barra Inferior Fixa Mobile (< 720px) */}
      <div className="zl-fixed-tabbar">
        <TabBar
          items={navItems}
          active={aba}
          onSelect={(id) => trocarAba(id as AbaAtiva)}
        />
      </div>
    </div>
  );
}
