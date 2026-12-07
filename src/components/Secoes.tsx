import {
  Activity,
  ArrowRight,
  AtSign,
  Flame,
  Clock,
  FileSearch,
  Image as ImageIcon,
  Lock,
  MapPin,
  MessageCircle,
  Mic,
  Sparkles,
  Trash2,
  TriangleAlert,
} from "lucide-react";
import type { Bloco } from "@/lib/conteudo-exemplo";
import type { SecaoRenderizada } from "@/lib/relatorio";
import {
  AudiosInterativos,
  ConversaView,
  ConversasAbas,
  GaleriaInterativa,
} from "./BlocosInterativos";

/* ───────────────────────────── blocos ───────────────────────────────── */

function Metricas({ bloco }: { bloco: Extract<Bloco, { tipo: "metricas" }> }) {
  return (
    <dl className="grid grid-cols-2 gap-2">
      {bloco.itens.map((item) => (
        <div
          key={item.rotulo}
          className="rounded-xl border border-base-line bg-base-raise px-3 py-2.5"
        >
          <dt className="text-[10.5px] font-medium uppercase tracking-wider text-texto-dim">
            {item.rotulo}
          </dt>
          <dd
            className={`mt-1 text-[19px] font-bold leading-none tabular-nums ${
              item.destaque ? "text-zap" : "text-texto"
            }`}
          >
            {item.valor}
          </dd>
          {item.nota ? (
            <p className="mt-1 text-[11px] leading-snug text-texto-dim">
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
    <ol className="relative space-y-3 pl-6">
      {/* trilho da linha do tempo */}
      <span
        className="absolute bottom-2 left-[7px] top-2 w-px bg-base-line"
        aria-hidden
      />
      {bloco.itens.map((item, i) => (
        <li key={i} className="relative">
          <span
            className={`absolute -left-6 top-1 flex h-[15px] w-[15px] items-center justify-center rounded-full border-2 border-base ${
              item.foraDaRotina ? "bg-alerta" : "bg-base-line"
            }`}
            aria-hidden
          >
            {item.foraDaRotina ? (
              <span className="h-1 w-1 rounded-full bg-base" />
            ) : null}
          </span>
          <div
            className={`rounded-xl border px-3 py-2.5 ${
              item.foraDaRotina
                ? "border-alerta/30 bg-alerta/[0.07]"
                : "border-base-line bg-base-raise"
            }`}
          >
            <div className="flex items-start justify-between gap-2">
              <p className="flex min-w-0 items-center gap-1.5 text-[13.5px] font-semibold text-texto">
                <MapPin
                  className={`h-3.5 w-3.5 flex-shrink-0 ${
                    item.foraDaRotina ? "text-alerta" : "text-texto-dim"
                  }`}
                />
                <span className="truncate">{item.local}</span>
              </p>
              <span className="flex-shrink-0 text-[11px] tabular-nums text-texto-dim">
                {item.quando}
              </span>
            </div>
            <p className="mt-1 pl-5 text-[12px] leading-snug text-texto-mute">
              {item.detalhe}
            </p>
            {item.coordenadas || item.precisao ? (
              <p className="mt-1 flex flex-wrap items-center gap-2 pl-5 font-mono text-[10.5px] text-texto-dim">
                {item.coordenadas ? <span>{item.coordenadas}</span> : null}
                {item.precisao ? (
                  <span className="rounded bg-base-panel px-1.5 py-0.5 font-sans text-[10px] text-texto-mute">
                    Precisão {item.precisao}
                  </span>
                ) : null}
              </p>
            ) : null}
            {item.foraDaRotina ? (
              <p className="mt-1.5 pl-5 text-[10.5px] font-semibold uppercase tracking-wide text-alerta">
                Fora da rotina
              </p>
            ) : null}
          </div>
        </li>
      ))}
    </ol>
  );
}

function Perfis({ bloco }: { bloco: Extract<Bloco, { tipo: "perfis" }> }) {
  return (
    <ul className="divide-y divide-base-line overflow-hidden rounded-xl border border-base-line bg-base-raise">
      {bloco.itens.map((item, i) => (
        <li key={i} className="flex items-center gap-3 px-3 py-3">
          <span className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-full bg-base-panel">
            <AtSign className="h-4 w-4 text-texto-dim" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[13.5px] font-semibold text-texto">
              {item.plataforma}
            </p>
            <p className="truncate font-mono text-[12px] text-texto-mute">
              {item.identificador}
            </p>
            <p className="mt-0.5 truncate text-[11.5px] text-texto-dim">
              {item.detalhe}
            </p>
          </div>
          {item.ativo ? (
            <span className="flex flex-shrink-0 items-center gap-1.5 rounded-full bg-zap/12 px-2 py-1 text-[10px] font-semibold uppercase tracking-wide text-zap">
              <span className="h-1.5 w-1.5 rounded-full bg-zap" />
              Ativo
            </span>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

function Analise({ bloco }: { bloco: Extract<Bloco, { tipo: "analise" }> }) {
  return (
    <div className="space-y-3.5">
      {bloco.itens.map((item, i) => {
        const alto = item.valor >= 60;
        return (
          <div key={i}>
            <div className="flex items-baseline justify-between gap-3">
              <p className="text-[13px] font-semibold text-texto">{item.rotulo}</p>
              <p
                className={`text-[14px] font-bold tabular-nums ${
                  alto ? "text-alerta" : "text-texto-mute"
                }`}
              >
                {item.valor}%
              </p>
            </div>
            <div
              className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-base-line"
              role="img"
              aria-label={`${item.rotulo}: ${item.valor} por cento`}
            >
              <div
                className={`h-full rounded-full ${alto ? "bg-alerta" : "bg-zap"}`}
                style={{ width: `${Math.min(100, Math.max(2, item.valor))}%` }}
              />
            </div>
            <p className="mt-1.5 text-[11.5px] leading-snug text-texto-dim">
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
      className={`rounded-xl border px-3.5 py-3 ${
        alerta ? "border-alerta/30 bg-alerta/[0.07]" : "border-base-line bg-base-raise"
      }`}
    >
      <p className="flex items-center gap-2 text-[13.5px] font-bold text-texto">
        <TriangleAlert
          className={`h-4 w-4 flex-shrink-0 ${alerta ? "text-alerta" : "text-texto-dim"}`}
        />
        {bloco.titulo}
      </p>
      <p className="mt-1.5 text-[12.5px] leading-relaxed text-texto-mute">
        {bloco.texto}
      </p>
    </div>
  );
}

function Blocos({ blocos }: { blocos: Bloco[] }) {
  return (
    <div className="space-y-4">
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
              <div key={i} className="space-y-2">
                {bloco.paragrafos.map((p, j) => (
                  <p
                    key={j}
                    className="text-[13.5px] leading-relaxed text-texto-mute"
                  >
                    {p}
                  </p>
                ))}
              </div>
            );
          case "lista":
            return (
              <ul key={i} className="space-y-2">
                {bloco.itens.map((item, j) => (
                  <li
                    key={j}
                    className="rounded-xl border border-base-line bg-base-raise px-3.5 py-3"
                  >
                    <div className="flex items-baseline justify-between gap-3">
                      <p className="text-[13.5px] font-semibold text-texto">
                        {item.titulo}
                      </p>
                      {item.marca ? (
                        <span className="flex-shrink-0 rounded-full bg-base-panel px-2 py-0.5 text-[10px] font-medium uppercase tracking-wide text-texto-dim">
                          {item.marca}
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-1 text-[12.5px] leading-relaxed text-texto-mute">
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

const ICONES = {
  resumo: FileSearch,
  conversa: MessageCircle,
  apagada: Trash2,
  midia: ImageIcon,
  audio: Mic,
  local: MapPin,
  conta: AtSign,
  analise: Activity,
  perfil: Flame,
  extra: Sparkles,
} as const;

/**
 * O lugar do conteúdo que ainda não abriu.
 *
 * Nada aqui é o conteúdo desfocado — ele não chegou ao navegador. São barras
 * vazias com a forma do que vem. É de propósito que pareça "processando" e
 * não "erro": o hachurado âmbar da versão anterior lia como falha do sistema.
 */
function Esqueleto() {
  const larguras = ["88%", "72%", "94%", "60%"];
  return (
    <div className="space-y-2" aria-hidden>
      {larguras.map((l, i) => (
        <div
          key={i}
          className="esqueleto h-3 rounded-full"
          style={{ width: l }}
        />
      ))}
    </div>
  );
}

function ofertaDaSecao(secaoId: string): { codigo: string; rotulo: string } {
  if (secaoId === "localizacao") {
    return { codigo: "PPPBFORC", rotulo: "Liberar agora com GPSFind" };
  }
  if (secaoId === "apagadas" || secaoId === "midia" || secaoId === "audios") {
    return { codigo: "PPPBFORD", rotulo: "Antecipar com RecBackup" };
  }
  return { codigo: "PPPBFORB", rotulo: "Liberar tudo com Acesso Vitalício" };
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
    <div className="mt-4 space-y-3">
      {secoes.map((secao) => {
        const Icone = ICONES[secao.icone];
        const oferta = ofertaDaSecao(secao.id);
        return (
          <section
            key={secao.id}
            id={secao.id}
            className="scroll-mt-20 overflow-hidden rounded-2xl border border-base-line bg-base-raise"
          >
            <header className="flex items-start gap-3 px-4 pt-4">
              <span
                className={`flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl ${
                  secao.aberta ? "bg-zap/12 text-zap" : "bg-base-panel text-texto-dim"
                }`}
              >
                <Icone className="h-[18px] w-[18px]" />
              </span>

              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <h2 className="truncate text-[16px] font-bold tracking-tight text-texto">
                    {secao.titulo}
                  </h2>
                  {secao.aberta ? null : (
                    <Lock className="h-3.5 w-3.5 flex-shrink-0 text-texto-dim" />
                  )}
                </div>
                <p className="mt-0.5 text-[12.5px] leading-snug text-texto-dim">
                  {secao.resumo}
                </p>
              </div>
            </header>

            <div className="px-4 pb-4 pt-3.5">
              {secao.aberta && secao.conteudo ? (
                <Blocos blocos={secao.conteudo.blocos} />
              ) : (
                <div className="rounded-xl border border-base-line bg-base-card p-3.5">
                  <Esqueleto />
                  <div className="mt-3.5 flex flex-wrap items-center justify-between gap-2 border-t border-base-line pt-3">
                    <p className="flex items-center gap-2 text-[12px] text-texto-mute">
                      <Clock className="h-3.5 w-3.5 flex-shrink-0 text-texto-dim" />
                      Liberação em{" "}
                      <span className="font-semibold text-texto">{quandoLibera}</span>
                    </p>
                    {onDesbloquearModulo ? (
                      <button
                        type="button"
                        onClick={() => onDesbloquearModulo(oferta.codigo)}
                        className="inline-flex items-center gap-1 rounded-full border border-zap/35 bg-zap/10 px-3 py-1 text-[11px] font-bold text-zap transition hover:bg-zap hover:text-base"
                      >
                        {oferta.rotulo}
                        <ArrowRight className="h-3 w-3" />
                      </button>
                    ) : null}
                  </div>
                </div>
              )}
            </div>
          </section>
        );
      })}
    </div>
  );
}
