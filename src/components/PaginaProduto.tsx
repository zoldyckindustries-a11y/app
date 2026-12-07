"use client";

import Link from "next/link";
import {
  ArrowLeft,
  ArrowUpRight,
  CheckCircle2,
  Clock,
  EyeOff,
  Flame,
  HardDriveDownload,
  Image as ImageIcon,
  Infinity as InfinityIcon,
  Instagram,
  Lock,
  MapPin,
  MessageCircle,
  Mic,
  PhoneCall,
  Radar,
  ShieldCheck,
  Sparkles,
  Star,
  Video,
} from "lucide-react";
import type { AdicionalParaPainel, CodigoAdicional } from "@/lib/adicionais";

const ESTILO_ICONE = {
  vitalicio: {
    Icone: InfinityIcon,
    cor: "text-zap",
    fundo: "bg-zap/15",
  },
  gps: {
    Icone: MapPin,
    cor: "text-emerald-400",
    fundo: "bg-emerald-500/15",
  },
  insta: {
    Icone: Instagram,
    cor: "text-pink-400",
    fundo: "bg-pink-500/15",
  },
  backup: {
    Icone: HardDriveDownload,
    cor: "text-zap",
    fundo: "bg-zap/15",
  },
  tinder: {
    Icone: Flame,
    cor: "text-rose-400",
    fundo: "bg-rose-500/15",
  },
  escudo: {
    Icone: ShieldCheck,
    cor: "text-sky-400",
    fundo: "bg-sky-500/15",
  },
} as const;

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

function SobreposicaoBloqueio({ texto }: { texto: string }) {
  return (
    <div className="absolute inset-0 z-10 flex flex-col items-center justify-center bg-base/45 px-4 text-center backdrop-blur-[2px]">
      <span className="flex h-11 w-11 items-center justify-center rounded-2xl border border-zap/40 bg-base-raise text-zap shadow-[0_0_24px_rgba(184,255,0,0.2)]">
        <Lock className="h-5 w-5" />
      </span>
      <p className="mt-2.5 text-[13px] font-bold text-texto">{texto}</p>
      <p className="mt-0.5 text-[11px] text-texto-mute">
        Desbloqueie este módulo para revelar todos os dados
      </p>
    </div>
  );
}

function PreviaBloqueada({
  codigo,
  alvoTelefone,
}: {
  codigo: CodigoAdicional;
  alvoTelefone: string;
}) {
  if (codigo === "PPPBFORC") {
    // GPSFind
    return (
      <div className="space-y-3">
        <div className="relative overflow-hidden rounded-2xl border border-base-line bg-base-raise p-4">
          <div className="malha relative flex h-44 flex-col items-center justify-center rounded-xl border border-base-line bg-base-card">
            <div className="blur-[4px] select-none pointer-events-none flex flex-col items-center">
              <span className="flex h-12 w-12 items-center justify-center rounded-full bg-emerald-500/20 text-emerald-400">
                <MapPin className="h-6 w-6" />
              </span>
              <p className="mt-2 font-mono text-[13px] font-bold text-texto">
                -23.31••, -51.16••
              </p>
              <p className="text-[11px] text-texto-mute">
                Av. Brasil, 1.240 · Parada de 1h42
              </p>
            </div>
            <SobreposicaoBloqueio texto="Localização em tempo real bloqueada" />
          </div>

          <div className="mt-3 space-y-2 blur-[4px] select-none pointer-events-none">
            {[
              { local: "Parada fora da rotina · Centro", hora: "Ontem, 23:47" },
              { local: "Deslocamento noturno · 4,2 km", hora: "Sáb, 00:51" },
            ].map((p, i) => (
              <div
                key={i}
                className="flex items-center justify-between rounded-xl border border-base-line bg-base-card px-3 py-2 text-[12px]"
              >
                <span className="font-semibold text-texto">{p.local}</span>
                <span className="font-mono text-texto-dim">{p.hora}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (codigo === "PPPBFORF") {
    // InstaLens
    return (
      <div className="relative overflow-hidden rounded-2xl border border-base-line bg-base-raise p-4">
        <div className="flex items-center justify-between border-b border-base-line pb-3">
          <div className="flex items-center gap-2.5 blur-[4px] select-none pointer-events-none">
            <span className="flex h-10 w-10 items-center justify-center rounded-full bg-pink-500/20 text-pink-400">
              <Instagram className="h-5 w-5" />
            </span>
            <div>
              <p className="text-[13px] font-bold text-texto">@perfil_alvo</p>
              <p className="text-[11px] text-texto-dim">2 contas vinculadas</p>
            </div>
          </div>
          <span className="rounded-full bg-pink-500/15 px-2.5 py-0.5 text-[10px] font-bold text-pink-300">
            9 directs ocultos
          </span>
        </div>

        <div className="relative mt-3 space-y-2">
          <div className="grid grid-cols-3 gap-2 blur-[4px] select-none pointer-events-none">
            <div className="rounded-xl bg-base-card p-2.5 text-center">
              <p className="font-mono text-[16px] font-bold text-texto">9</p>
              <p className="text-[10px] text-texto-dim">Directs ocultos</p>
            </div>
            <div className="rounded-xl bg-base-card p-2.5 text-center">
              <p className="font-mono text-[16px] font-bold text-texto">4</p>
              <p className="text-[10px] text-texto-dim">Mais visitados</p>
            </div>
            <div className="rounded-xl bg-base-card p-2.5 text-center">
              <p className="font-mono text-[16px] font-bold text-texto">11</p>
              <p className="text-[10px] text-texto-dim">Stories vistos</p>
            </div>
          </div>

          <div className="space-y-2 pt-1 blur-[5px] select-none pointer-events-none">
            <div className="rounded-xl border border-base-line bg-base-card p-3">
              <p className="text-[11px] font-bold text-pink-300">
                Direct · Modo temporário
              </p>
              <p className="mt-1 text-[12.5px] text-texto">
                “me chama por aqui quando sair de casa hoje”
              </p>
            </div>
            <div className="rounded-xl border border-base-line bg-base-card p-3">
              <p className="text-[11px] font-bold text-texto-dim">
                Conta secundária detectada
              </p>
              <p className="mt-1 font-mono text-[12px] text-texto">
                @priv.•••• · ativa às 01:18
              </p>
            </div>
          </div>

          <SobreposicaoBloqueio texto="Relatório InstaLens bloqueado" />
        </div>
      </div>
    );
  }

  if (codigo === "PPPBFORD") {
    // Recuperação Completa de Backup
    return (
      <div className="relative overflow-hidden rounded-2xl border border-base-line bg-base-raise p-4">
        <div className="flex items-center justify-between pb-3">
          <span className="text-[12.5px] font-bold text-texto">
            Arquivos ocultos encontrados
          </span>
          <span className="rounded-full bg-alerta/15 px-2.5 py-0.5 font-mono text-[10.5px] font-bold text-alerta">
            23 mídias · 11 áudios
          </span>
        </div>

        <div className="relative">
          <div className="grid grid-cols-3 gap-2 blur-[4px] select-none pointer-events-none">
            {[
              { rotulo: "Foto 1x", Icone: EyeOff },
              { rotulo: "Vídeo 0:18", Icone: Video },
              { rotulo: "Foto apagada", Icone: ImageIcon },
              { rotulo: "Áudio 0:47", Icone: Mic },
              { rotulo: "Chamada 14m", Icone: PhoneCall },
              { rotulo: "Conversa", Icone: MessageCircle },
            ].map((m, i) => (
              <div
                key={i}
                className="flex h-20 flex-col items-center justify-center rounded-xl border border-base-line bg-base-card p-2 text-center"
              >
                <m.Icone className="h-5 w-5 text-alerta" />
                <span className="mt-1.5 text-[10.5px] font-semibold text-texto">
                  {m.rotulo}
                </span>
              </div>
            ))}
          </div>
          <SobreposicaoBloqueio texto="Backup bruto criptografado" />
        </div>
      </div>
    );
  }

  if (codigo === "PPPBFORI") {
    // Tinder Search
    return (
      <div className="relative overflow-hidden rounded-2xl border border-base-line bg-base-raise p-4">
        <div className="flex items-center justify-between pb-3">
          <span className="flex items-center gap-1.5 text-[12.5px] font-bold text-texto">
            <Radar className="h-4 w-4 text-rose-400" />
            Radar de perfis ocultos
          </span>
          <span className="rounded-full bg-rose-500/15 px-2.5 py-0.5 text-[10.5px] font-bold text-rose-300">
            12 perfis compatíveis
          </span>
        </div>

        <div className="relative space-y-2">
          <div className="space-y-2 blur-[5px] select-none pointer-events-none">
            {[
              { app: "Tinder", detalhe: "Ativo ontem às 23:18 · Raio 4 km" },
              { app: "Bumble", detalhe: "Bio alterada há 9 dias · 2 fotos novas" },
              { app: "Happn", detalhe: "Cruzamento na região central" },
            ].map((p, i) => (
              <div
                key={i}
                className="flex items-center justify-between rounded-xl border border-base-line bg-base-card px-3.5 py-3"
              >
                <div>
                  <p className="text-[13px] font-bold text-texto">{p.app}</p>
                  <p className="text-[11px] text-texto-mute">{p.detalhe}</p>
                </div>
                <span className="rounded-full bg-rose-500/20 px-2 py-0.5 text-[10px] font-bold text-rose-300">
                  Ativo
                </span>
              </div>
            ))}
          </div>
          <SobreposicaoBloqueio texto="Perfis ocultos bloqueados" />
        </div>
      </div>
    );
  }

  if (codigo === "PPU38CQI9HC") {
    // Proteção Anti-Alerta
    return (
      <div className="relative overflow-hidden rounded-2xl border border-base-line bg-base-raise p-4">
        <div className="flex items-center justify-between pb-3">
          <span className="flex items-center gap-1.5 text-[12.5px] font-bold text-texto">
            <ShieldCheck className="h-4 w-4 text-sky-400" />
            Blindagem Anti-Alerta
          </span>
          <span className="rounded-full bg-sky-500/15 px-2.5 py-0.5 text-[10px] font-bold text-sky-300">
            Modo Invisível
          </span>
        </div>

        <div className="relative space-y-2">
          <div className="space-y-2 blur-[4px] select-none pointer-events-none">
            {[
              "Supressão de aviso de novo acesso Web",
              "Ocultamento de sincronização em segundo plano",
              "Mascara de sessão ativa no aparelho alvo",
            ].map((item) => (
              <div
                key={item}
                className="flex items-center justify-between rounded-xl border border-base-line bg-base-card px-3.5 py-2.5 text-[12px]"
              >
                <span className="font-semibold text-texto">{item}</span>
                <span className="text-sky-400">Ativo</span>
              </div>
            ))}
          </div>
          <SobreposicaoBloqueio texto="Proteção Anti-Alerta bloqueada" />
        </div>
      </div>
    );
  }

  // PPPBFORB — Acesso Vitalício
  return (
    <div className="relative overflow-hidden rounded-2xl border border-base-line bg-base-raise p-4">
      <div className="flex items-center justify-between pb-3">
        <span className="text-[12.5px] font-bold text-texto">
          Seções aguardando liberação ({alvoTelefone})
        </span>
        <span className="rounded-full bg-zap/15 px-2.5 py-0.5 text-[10.5px] font-bold text-zap">
          6 módulos prontos
        </span>
      </div>

      <div className="relative">
        <div className="grid grid-cols-2 gap-2 blur-[3px] select-none pointer-events-none">
          {[
            "Mensagens apagadas",
            "Mídia privada (1x)",
            "Áudios interceptados",
            "Localização",
            "Contas vinculadas",
            "Análise por IA",
          ].map((sec) => (
            <div
              key={sec}
              className="flex items-center gap-2 rounded-xl border border-base-line bg-base-card px-3 py-2.5 text-[11.5px] font-semibold text-texto"
            >
              <Lock className="h-3.5 w-3.5 text-zap" />
              <span className="truncate">{sec}</span>
            </div>
          ))}
        </div>
        <SobreposicaoBloqueio texto="Acesso imediato + Vitalício bloqueado" />
      </div>
    </div>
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
  const estilo = ESTILO_ICONE[produto.icone];
  const Icone = estilo.Icone;
  const hrefCheckout = montarUrl(produto.checkoutUrl, telefoneConta, emailConta);

  return (
    <div className="min-h-dvh pb-32">
      {/* Header */}
      <header className="sticky top-0 z-30 border-b border-base-line bg-base/95 backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-[38rem] items-center justify-between gap-3 px-4">
          <Link
            href="/relatorio"
            className="inline-flex items-center gap-1.5 rounded-full border border-base-line bg-base-raise px-3 py-1.5 text-[12px] font-semibold text-texto-mute transition hover:text-texto"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Voltar
          </Link>

          <span className="font-mono text-[11px] text-texto-dim">
            Cód. {produto.codigo}
          </span>

          {produto.adquirido ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-zap/15 px-2.5 py-1 text-[10.5px] font-bold text-zap">
              <CheckCircle2 className="h-3 w-3" />
              Ativo
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 rounded-full border border-base-line bg-base-raise px-2.5 py-1 text-[10.5px] font-bold text-texto-dim">
              <Lock className="h-3 w-3" />
              Bloqueado
            </span>
          )}
        </div>
      </header>

      <main className="mx-auto w-full max-w-[38rem] space-y-5 px-4 pt-5">
        {/* Hero do Produto */}
        <section className="hero-glow rounded-3xl border border-base-line p-5">
          <div className="flex items-start gap-4">
            <span
              className={`flex h-14 w-14 flex-shrink-0 items-center justify-center rounded-2xl border border-white/10 ${estilo.fundo} ${estilo.cor}`}
            >
              <Icone className="h-7 w-7" />
            </span>

            <div className="min-w-0 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-zap/15 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-zap">
                  {produto.destaque}
                </span>
                <span className="flex items-center gap-1 text-[11px] text-texto-mute">
                  <Star className="h-3 w-3 fill-alerta text-alerta" />
                  4.9
                </span>
              </div>
              <h1 className="mt-1.5 text-[21px] font-extrabold leading-tight text-texto">
                {produto.titulo}
              </h1>
              <p className="mt-1 text-[13px] text-texto-mute">
                {produto.subtitulo}
              </p>
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-3 text-[11.5px] text-texto-mute">
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="h-3.5 w-3.5 text-zap" />
              Alvo: <strong className="text-texto">{alvoNome || "Dossiê"}</strong>{" "}
              <span className="font-mono">({alvoTelefoneFormatado})</span>
            </span>
            <span className="flex items-center gap-1 text-zap">
              <Sparkles className="h-3 w-3" />
              Pronto para ativação
            </span>
          </div>
        </section>

        {/* Pré-visualização Bloqueada */}
        <section className="space-y-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-bold text-texto">
              Pré-visualização do módulo
            </h2>
            <span className="text-[11px] text-texto-dim">
              {produto.adquirido ? "Liberado no seu painel" : "Conteúdo bloqueado"}
            </span>
          </div>

          <PreviaBloqueada
            codigo={produto.codigo}
            alvoTelefone={alvoTelefoneFormatado}
          />
        </section>

        {/* Benefícios */}
        <section className="rounded-2xl border border-base-line bg-base-raise p-4">
          <h2 className="text-[15px] font-bold text-texto">
            O que você desbloqueia
          </h2>
          <ul className="mt-3 space-y-2.5 text-[13px] text-texto">
            {produto.beneficios.map((b) => (
              <li key={b} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-zap" />
                <span>{b}</span>
              </li>
            ))}
          </ul>

          <div className="mt-4 flex items-center gap-2 rounded-xl border border-base-line bg-base-card px-3 py-2.5 text-[11.5px] text-texto-mute">
            <Clock className="h-3.5 w-3.5 flex-shrink-0 text-zap" />
            <span>
              Ativação automática e imediata na sua conta assim que o pagamento for
              confirmado.
            </span>
          </div>
        </section>
      </main>

      {/* Barra fixa de checkout */}
      <div className="fixed inset-x-0 bottom-0 z-40 border-t border-base-line bg-base/95 px-4 py-3 pb-[calc(0.75rem+env(safe-area-inset-bottom))] backdrop-blur">
        <div className="mx-auto flex w-full max-w-[38rem] items-center justify-between gap-4">
          {produto.adquirido ? (
            <Link
              href="/relatorio"
              className="flex w-full items-center justify-center gap-2 rounded-full bg-zap px-5 py-3.5 text-[14px] font-extrabold text-base"
            >
              Módulo Ativo · Abrir no Relatório
              <ArrowUpRight className="h-4 w-4" />
            </Link>
          ) : (
            <>
              <div className="min-w-0">
                <p className="text-[10.5px] font-semibold uppercase tracking-wider text-texto-dim">
                  Pagamento único
                </p>
                <p className="font-mono text-[20px] font-extrabold leading-none text-texto">
                  {produto.preco}
                </p>
              </div>
              <a
                href={hrefCheckout}
                target="_blank"
                rel="noopener noreferrer"
                className="flex flex-1 items-center justify-center gap-2 rounded-full bg-zap px-5 py-3.5 text-[14px] font-extrabold text-base shadow-[0_0_24px_rgba(184,255,0,0.3)] transition hover:bg-zap-dark"
              >
                Desbloquear Agora
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
