"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Award,
  CheckCircle2,
  ChevronRight,
  Crown,
  FileSearch,
  Home,
  Image as ImageIcon,
  Lock,
  MapPin,
  MessageCircle,
  Mic,
  ShieldCheck,
  ShoppingBag,
  Smartphone,
  Sparkles,
  Target,
  Trash2,
  User,
  Zap,
} from "lucide-react";
import type { AdicionalParaPainel } from "@/lib/adicionais";
import type {
  DefinicaoConquista,
  DiaJornada,
  EstadoGamificacao,
  ResultadoAcaoGamificacao,
} from "@/lib/gamificacao-tipos";
import type { Liberacao } from "@/lib/liberacao";
import type { SecaoRenderizada, Totais } from "@/lib/relatorio";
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

const ABAS: { id: AbaAtiva; rotulo: string; Icone: typeof Home }[] = [
  { id: "inicio", rotulo: "Início", Icone: Home },
  { id: "relatorio", rotulo: "Relatório", Icone: FileSearch },
  { id: "missoes", rotulo: "Missões", Icone: Target },
  { id: "loja", rotulo: "Loja", Icone: ShoppingBag },
  { id: "perfil", rotulo: "Perfil", Icone: User },
];

const BARRAS_SEMANA = [
  { dia: "Seg", altura: 42 },
  { dia: "Ter", altura: 68 },
  { dia: "Qua", altura: 55 },
  { dia: "Qui", altura: 82 },
  { dia: "Sex", altura: 94 },
  { dia: "Sáb", altura: 74 },
  { dia: "Dom", altura: 88 },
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
  const [produtoModal, setProdutoModal] = useState<string | null>(null);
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
        titulo: `+${xpInicialGanho} XP ganhos`,
        detalhe: "Check-in e progresso da jornada registrados.",
      });
    }
    if (novasConquistasIniciais.length > 0) {
      iniciais.push({
        id: 2,
        titulo: `Conquista: ${novasConquistasIniciais[0].titulo}`,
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
          `+${res.xpGanho} XP adicionados`,
          acao === "resgatar_missao"
            ? "Recompensa da missão resgatada."
            : "Progresso salvo no seu perfil."
        );
      }
      for (const c of res.novasConquistas) {
        adicionarToast(`Conquista desbloqueada: ${c.titulo}`, c.descricao);
      }
    } finally {
      if (acao === "resgatar_missao") setResgatandoId(null);
    }
  }

  const missoesProntas = gamificacao.missoes.filter(
    (m) => m.concluida && !m.resgatada
  ).length;

  const cartoesPlacar = [
    { valor: totais.mensagens, rotulo: "Conversas", Icone: MessageCircle },
    { valor: totais.recuperadas, rotulo: "Apagadas", Icone: Trash2, destaque: true },
    { valor: totais.midias, rotulo: "Mídias", Icone: ImageIcon },
    { valor: totais.audios, rotulo: "Áudios", Icone: Mic },
  ];

  const secoesExibidas =
    filtroSecao === "geral"
      ? secoes
      : secoes.filter((s) => s.id === filtroSecao);

  return (
    <div className="min-h-dvh pb-24 md:pb-14">
      {/* Header fixo */}
      <header className="sticky top-0 z-30 border-b border-base-line bg-base/95 backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-[44rem] items-center justify-between gap-3 px-4">
          <div className="flex min-w-0 items-center gap-2">
            <span className="flex h-7 w-7 items-center justify-center rounded-full border border-zap/40 bg-zap/15 text-zap">
              <ShieldCheck className="h-4 w-4" />
            </span>
            <span className="truncate text-[16px] font-extrabold tracking-tight text-texto">
              Zap<span className="text-zap">Lens</span>
            </span>
          </div>

          {/* Navegação Desktop */}
          <nav
            aria-label="Navegação principal"
            className="hidden items-center gap-1 md:flex"
          >
            {ABAS.map(({ id, rotulo, Icone }) => {
              const ativa = aba === id;
              return (
                <button
                  key={id}
                  type="button"
                  onClick={() => trocarAba(id)}
                  className={`relative flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-bold transition ${
                    ativa
                      ? "bg-zap text-base"
                      : "text-texto-mute hover:bg-base-raise hover:text-texto"
                  }`}
                >
                  <Icone className="h-3.5 w-3.5" />
                  {rotulo}
                  {id === "missoes" && missoesProntas > 0 ? (
                    <span className="h-1.5 w-1.5 rounded-full bg-zap" />
                  ) : null}
                </button>
              );
            })}
          </nav>

          {/* Pill de Nível e XP */}
          <button
            type="button"
            onClick={() => trocarAba("perfil")}
            className="flex flex-shrink-0 items-center gap-1.5 rounded-full border border-zap/30 bg-base-raise px-3 py-1 text-[11px] font-bold text-texto transition hover:border-zap"
          >
            <Zap className="h-3 w-3 text-zap" />
            <span>Nv.{gamificacao.nivel.nivel}</span>
            <span className="font-mono text-zap">
              {gamificacao.nivel.xpTotal} XP
            </span>
          </button>
        </div>
      </header>

      {/* Notificações de XP / Conquista */}
      {toasts.length > 0 ? (
        <div
          aria-live="polite"
          className="pointer-events-none fixed right-4 top-16 z-40 flex w-[calc(100%-2rem)] max-w-xs flex-col gap-2"
        >
          {toasts.map((t) => (
            <div
              key={t.id}
              className="animate-subir flex items-start gap-2.5 rounded-2xl border border-zap/45 bg-base-raise/95 px-3.5 py-2.5 shadow-xl backdrop-blur"
            >
              <Award className="mt-0.5 h-4 w-4 flex-shrink-0 text-zap" />
              <div className="min-w-0">
                <p className="text-[12.5px] font-bold text-texto">{t.titulo}</p>
                <p className="text-[11px] text-texto-mute">{t.detalhe}</p>
              </div>
            </div>
          ))}
        </div>
      ) : null}

      <main className="mx-auto w-full max-w-[44rem] px-4 pt-5">
        {demo ? (
          <p className="mb-4 rounded-xl border border-base-line bg-base-raise px-3.5 py-2.5 text-[11.5px] leading-relaxed text-texto-dim print:hidden">
            <span className="font-semibold text-texto-mute">
              Acesso livre de desenvolvimento.
            </span>{" "}
            Conta de demonstração — veja <span className="font-mono">src/lib/dev.ts</span>.
          </p>
        ) : null}

        {aba === "inicio" ? (
          <AbaInicio
            nome={nome}
            inicial={inicial}
            alvoTelefoneFormatado={alvoTelefoneFormatado}
            liberacao={liberacao}
            quandoLibera={quandoLibera}
            jornada={jornada}
            gamificacao={gamificacao}
            adicionais={adicionais}
            onNavegar={trocarAba}
            onAbrirProduto={(codigo) => {
              router.push(`/produto/${codigo}`);
            }}
            onAbrirAntecipacao={() => setAntecipacaoAberta(true)}
          />
        ) : null}

        {aba === "relatorio" ? (
          <div className="space-y-4">
            {/* Cabeçalho + Pills de filtro (Geral, Conversas, Mídias, Áudios...) */}
            <div>
              <h1 className="text-[22px] font-extrabold tracking-tight text-texto">
                Relatório
              </h1>
              <nav
                aria-label="Seções do relatório"
                className="sem-barra -mx-4 mt-3 flex gap-2 overflow-x-auto px-4 pb-0.5"
              >
                <button
                  type="button"
                  onClick={() => setFiltroSecao("geral")}
                  className={`flex-shrink-0 rounded-full px-4 py-1.5 text-[12px] font-bold transition ${
                    filtroSecao === "geral"
                      ? "bg-zap text-base"
                      : "border border-base-line bg-base-raise text-texto-mute hover:text-texto"
                  }`}
                >
                  Geral
                </button>
                {secoes.map((s) => {
                  const ativo = filtroSecao === s.id;
                  return (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => {
                        setFiltroSecao(s.id);
                        if (s.aberta) registrarAcao("explorar_secao", s.id);
                      }}
                      className={`flex flex-shrink-0 items-center gap-1.5 rounded-full px-3.5 py-1.5 text-[12px] font-bold transition ${
                        ativo
                          ? "bg-zap text-base"
                          : "border border-base-line bg-base-raise text-texto-mute hover:text-texto"
                      }`}
                    >
                      {s.aberta ? null : <Lock className="h-3 w-3" />}
                      {s.curto}
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* 4 Cards de Estatísticas com Ícones */}
            <dl className="grid grid-cols-4 gap-2">
              {cartoesPlacar.map((c) => {
                const Icone = c.Icone;
                return (
                  <div
                    key={c.rotulo}
                    className="flex flex-col items-center rounded-2xl border border-base-line bg-base-raise px-1.5 py-3 text-center"
                  >
                    <Icone
                      className={`h-4.5 w-4.5 ${
                        c.destaque ? "text-alerta" : "text-zap"
                      }`}
                    />
                    <dd
                      className={`mt-2 font-mono text-[19px] font-extrabold leading-none tabular-nums ${
                        c.destaque ? "text-alerta" : "text-texto"
                      }`}
                    >
                      {c.valor}
                    </dd>
                    <dt className="mt-1 text-[10px] font-medium text-texto-dim">
                      {c.rotulo}
                    </dt>
                  </div>
                );
              })}
            </dl>

            {/* Gráfico de Barras "Estatísticas de Acesso" */}
            {filtroSecao === "geral" ? (
              <section className="rounded-2xl border border-base-line bg-base-raise p-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h2 className="text-[14.5px] font-bold text-texto">
                      Estatísticas de Acesso
                    </h2>
                    <p className="text-[11.5px] text-texto-dim">
                      Atividade analisada nos últimos 7 dias
                    </p>
                  </div>
                  <span className="rounded-full bg-zap/15 px-2 py-0.5 font-mono text-[11px] font-bold text-zap">
                    +24%
                  </span>
                </div>

                <div className="mt-4 flex h-28 items-end justify-between gap-2 px-1">
                  {BARRAS_SEMANA.map((b) => (
                    <div
                      key={b.dia}
                      className="flex flex-1 flex-col items-center gap-1.5"
                    >
                      <div className="flex h-20 w-full items-end justify-center">
                        <div
                          className="w-full max-w-[18px] rounded-t-md bg-gradient-to-t from-zap-dark/60 to-zap"
                          style={{ height: `${b.altura}%` }}
                        />
                      </div>
                      <span className="text-[10.5px] text-texto-dim">{b.dia}</span>
                    </div>
                  ))}
                </div>
              </section>
            ) : null}

            {/* Card do alvo + ações */}
            <section className="rounded-2xl border border-base-line bg-base-raise p-4">
              <div className="flex items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-[10.5px] font-semibold uppercase tracking-wider text-zap">
                    Alvo monitorado · {protocolo}
                  </p>
                  <h2 className="mt-0.5 truncate text-[16px] font-bold text-texto">
                    {nome || "Relatório"} ·{" "}
                    <span className="font-mono text-[13.5px] text-texto-mute">
                      {alvoTelefoneFormatado}
                    </span>
                  </h2>
                </div>
                <span className="flex flex-shrink-0 items-center gap-1 rounded-full bg-zap/15 px-2.5 py-1 text-[10.5px] font-bold text-zap">
                  <Smartphone className="h-3 w-3" />
                  98,6%
                </span>
              </div>

              <AcoesDossie ultimaSincronizacaoInicial={dataCurta} />
            </section>

            {/* Detalhes do Relatório (Atalhos rápidos) */}
            {filtroSecao === "geral" ? (
              <section className="space-y-2">
                <h2 className="text-[15px] font-bold text-texto">
                  Detalhes do Relatório
                </h2>
                <div className="space-y-2">
                  {[
                    {
                      id: "conversas",
                      titulo: "Conversas Recuperadas",
                      sub: "Acesse conversas apagadas e restauradas",
                      contagem: `+${totais.mensagens}`,
                      Icone: MessageCircle,
                    },
                    {
                      id: "midia",
                      titulo: "Mídias Privadas",
                      sub: "Fotos, vídeos e visualização única",
                      contagem: `+${totais.midias}`,
                      Icone: ImageIcon,
                    },
                    {
                      id: "localizacao",
                      titulo: "Localizações",
                      sub: "Histórico de locais e paradas",
                      contagem: "+4",
                      Icone: MapPin,
                    },
                  ].map((item) => {
                    const secaoAlvo = secoes.find((s) => s.id === item.id);
                    const aberta = Boolean(secaoAlvo?.aberta);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => {
                          setFiltroSecao(item.id);
                          if (aberta) registrarAcao("explorar_secao", item.id);
                        }}
                        className="flex w-full items-center gap-3 rounded-2xl border border-base-line bg-base-raise p-3.5 text-left transition hover:border-zap/35"
                      >
                        <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-base-card text-zap">
                          <item.Icone className="h-5 w-5" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="text-[13.5px] font-bold text-texto">
                            {item.titulo}
                          </p>
                          <p className="truncate text-[11.5px] text-texto-mute">
                            {item.sub}
                          </p>
                        </div>
                        <span className="font-mono text-[12.5px] font-bold text-zap">
                          {aberta ? item.contagem : <Lock className="h-4 w-4 text-texto-dim" />}
                        </span>
                        <ChevronRight className="h-4 w-4 text-texto-dim" />
                      </button>
                    );
                  })}
                </div>
              </section>
            ) : null}

            <Secoes
              secoes={secoesExibidas}
              quandoLibera={quandoLibera}
              onDesbloquearModulo={(codigo) => {
                router.push(`/produto/${codigo}`);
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
            codigoModalInicial={produtoModal}
            onLimparModalInicial={() => setProdutoModal(null)}
            onInspecionarModulo={(codigo) => registrarAcao("conhecer_modulo", codigo)}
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

      {/* Modal Épico de Level Up ("Nível X — Você evoluiu!") */}
      {levelUpModal ? (
        <div
          className="level-glow fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label="Você evoluiu de nível"
        >
          <div className="animate-subir w-full max-w-sm rounded-3xl border border-zap/35 bg-base-raise/90 p-6 text-center shadow-2xl">
            <div className="mx-auto flex h-24 w-24 items-center justify-center rounded-3xl border-2 border-zap bg-zap/15 shadow-[0_0_40px_rgba(184,255,0,0.35)]">
              <Crown className="h-12 w-12 text-zap" />
            </div>

            <h2 className="mt-5 text-[30px] font-black tracking-tight text-texto">
              Nível {levelUpModal.nivel}
            </h2>
            <p className="mt-1 text-[16px] font-bold text-zap">
              Você evoluiu!
            </p>
            <p className="mt-2 text-[13px] leading-relaxed text-texto-mute">
              Agora você é um{" "}
              <span className="font-bold text-texto">{levelUpModal.titulo}</span>{" "}
              e tem acesso a novas recompensas.
            </p>

            <div className="mt-5 grid grid-cols-2 gap-3">
              <div className="rounded-2xl border border-base-line bg-base-card p-3">
                <Sparkles className="mx-auto h-5 w-5 text-zap" />
                <p className="mt-1.5 font-mono text-[15px] font-extrabold text-texto">
                  +{levelUpModal.xpGanho}
                </p>
                <p className="text-[11px] text-texto-dim">XP</p>
              </div>
              <div className="rounded-2xl border border-base-line bg-base-card p-3">
                <Award className="mx-auto h-5 w-5 text-sky-400" />
                <p className="mt-1.5 font-mono text-[15px] font-extrabold text-texto">
                  Nível {levelUpModal.nivel}
                </p>
                <p className="text-[11px] text-texto-dim">Desbloqueado</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setLevelUpModal(null)}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-full bg-zap px-5 py-3.5 text-[14.5px] font-extrabold text-base shadow-[0_0_24px_rgba(184,255,0,0.3)] transition hover:bg-zap-dark"
            >
              Continuar
              <ArrowRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      ) : null}

      {/* Barra inferior mobile (5 abas) */}
      <nav
        aria-label="Menu inferior"
        className="fixed inset-x-0 bottom-0 z-30 border-t border-base-line bg-base/95 pb-[env(safe-area-inset-bottom)] backdrop-blur md:hidden print:hidden"
      >
        <div className="mx-auto grid max-w-[34rem] grid-cols-5">
          {ABAS.map(({ id, rotulo, Icone }) => {
            const ativa = aba === id;
            return (
              <button
                key={id}
                type="button"
                onClick={() => trocarAba(id)}
                className={`relative flex flex-col items-center justify-center gap-1 py-2.5 text-[10.5px] font-semibold transition ${
                  ativa ? "text-zap" : "text-texto-dim"
                }`}
              >
                <Icone className="h-4.5 w-4.5" />
                <span>{rotulo}</span>
                {id === "missoes" && missoesProntas > 0 ? (
                  <span className="absolute right-4 top-2 h-2 w-2 rounded-full bg-zap" />
                ) : null}
              </button>
            );
          })}
        </div>
      </nav>
    </div>
  );
}
