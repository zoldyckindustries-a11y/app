"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Check,
  ChevronDown,
  Copy,
  RefreshCw,
  Search,
  ShieldCheck,
  Webhook,
} from "lucide-react";

interface Log {
  id: string;
  recebidoEm: number;
  ip: string;
  httpStatus: number;
  resposta: Record<string, unknown>;
  code: string | null;
  statusVenda: number | null;
  produtoCode: string | null;
  email: string | null;
  duracaoMs: number;
}

interface Detalhe extends Log {
  payload: unknown;
  corpoBruto: string | null;
}

type Filtro = "todos" | "aceitos" | "recusados" | "erros";

const STATUS_VENDA: Record<number, string> = {
  0: "Sem status",
  1: "Pendente",
  2: "Aprovada",
  3: "Em análise",
  4: "Em disputa",
  5: "Recusada",
  6: "Cancelada",
  7: "Reembolsada",
  8: "Autorizada",
  9: "Chargeback",
  10: "Completa",
  12: "No checkout",
  13: "Expirada",
  15: "Regerada",
  16: "Em revisão",
};

const PRODUTOS: Record<string, string> = {
  PPPBFORA: "ZapLens",
  PPPBFORB: "Vitalício",
  PPPBFORC: "GPSFind",
  PPPBFORD: "Backup",
  PPPBFORF: "InstaLens",
  PPPBFORI: "Tinder Search",
};

const DATA = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  timeZone: "America/Sao_Paulo",
});

/** O que o sistema fez, numa frase, a partir da resposta gravada. */
function resultado(l: Log): { texto: string; tom: "ok" | "neutro" | "alerta" | "erro" } {
  const r = l.resposta ?? {};
  if (l.httpStatus >= 500) return { texto: String(r.erro ?? "Erro interno"), tom: "erro" };
  if (l.httpStatus >= 400) return { texto: String(r.erro ?? "Recusado"), tom: "erro" };
  if (r.repetido) return { texto: "Repetido (já processado)", tom: "neutro" };
  if (r.nova === true) return { texto: "Conta criada + e-mail enviado", tom: "ok" };
  if (r.nova === false) return { texto: "Conta já existia", tom: "ok" };
  if (r.revogado) return { texto: `Acesso removido (${r.revogado})`, tom: "alerta" };
  if (r.oferta) return { texto: `Adicional liberado (${r.oferta})`, tom: "ok" };
  if (r.ignorado !== undefined) return { texto: "Ignorado (status sem ação)", tom: "neutro" };
  if (r.aviso) return { texto: String(r.aviso), tom: "alerta" };
  return { texto: "OK", tom: "ok" };
}

const COR_TOM = {
  ok: "bg-zap/15 text-zap",
  neutro: "bg-base-panel text-texto-mute",
  alerta: "bg-amber-500/15 text-amber-300",
  erro: "bg-red-500/15 text-red-300",
};

export default function LogWebhooks() {
  const [logs, setLogs] = useState<Log[]>([]);
  const [contagem, setContagem] = useState({ total: 0, aceitos: 0, recusados: 0, erros: 0 });
  const [temMais, setTemMais] = useState(false);
  const [filtro, setFiltro] = useState<Filtro>("todos");
  const [busca, setBusca] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [aberto, setAberto] = useState<string | null>(null);
  const [detalhes, setDetalhes] = useState<Record<string, Detalhe>>({});
  const [copiado, setCopiado] = useState(false);

  const carregar = useCallback(
    async (antes?: string) => {
      setCarregando(true);
      setErro("");
      const qs = new URLSearchParams({ filtro });
      if (busca.trim()) qs.set("q", busca.trim());
      if (antes) qs.set("antes", antes);
      try {
        const r = await fetch(`/api/admin/webhooks?${qs}`);
        const j = await r.json();
        if (!r.ok) throw new Error(j.erro ?? "Falha ao carregar.");
        setLogs((prev) => (antes ? [...prev, ...j.logs] : j.logs));
        setTemMais(j.temMais);
        setContagem(j.contagem);
      } catch (e) {
        setErro(e instanceof Error ? e.message : "Falha ao carregar.");
      } finally {
        setCarregando(false);
      }
    },
    [filtro, busca]
  );

  useEffect(() => {
    const t = setTimeout(() => carregar(), busca ? 300 : 0);
    return () => clearTimeout(t);
  }, [carregar, busca]);

  async function alternar(id: string) {
    if (aberto === id) {
      setAberto(null);
      return;
    }
    setAberto(id);
    if (!detalhes[id]) {
      const r = await fetch(`/api/admin/webhooks?id=${id}`);
      const j = await r.json();
      if (r.ok) setDetalhes((d) => ({ ...d, [id]: j.log }));
    }
  }

  function copiar(texto: string) {
    navigator.clipboard.writeText(texto);
    setCopiado(true);
    setTimeout(() => setCopiado(false), 1500);
  }

  const abas: { id: Filtro; rotulo: string; n: number }[] = [
    { id: "todos", rotulo: "Todos", n: contagem.total },
    { id: "aceitos", rotulo: "Aceitos", n: contagem.aceitos },
    { id: "recusados", rotulo: "Recusados", n: contagem.recusados },
    { id: "erros", rotulo: "Erros", n: contagem.erros },
  ];

  return (
    <div className="min-h-dvh pb-16">
      <header className="sticky top-0 z-20 border-b border-base-line bg-base/95 backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-[52rem] items-center justify-between gap-3 px-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-zap" />
            <span className="text-[14px] font-bold tracking-tight text-texto">ZapLens</span>
            <span className="rounded-full border border-zap/30 bg-zap/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-zap">
              Admin
            </span>
          </div>
          <Link
            href="/admin"
            className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[12px] text-texto-dim transition hover:text-texto"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Usuários
          </Link>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[52rem] space-y-4 px-4 pt-6">
        <div className="flex items-center justify-between gap-2">
          <h1 className="flex items-center gap-2 text-[17px] font-bold text-texto">
            <Webhook className="h-4 w-4 text-zap" />
            Webhooks recebidos
          </h1>
          <button
            type="button"
            onClick={() => carregar()}
            className="flex items-center gap-1.5 rounded-lg border border-base-line bg-base-panel px-2.5 py-1.5 text-[12px] text-texto-mute hover:text-texto"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${carregando ? "animate-spin" : ""}`} />
            Atualizar
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {abas.map((a) => (
            <button
              key={a.id}
              type="button"
              onClick={() => setFiltro(a.id)}
              className={`rounded-full px-3 py-1 text-[12px] font-semibold transition ${
                filtro === a.id
                  ? "bg-zap text-base"
                  : "border border-base-line bg-base-panel text-texto-mute hover:text-texto"
              }`}
            >
              {a.rotulo} <span className="opacity-70">{a.n}</span>
            </button>
          ))}
        </div>

        <label className="flex items-center gap-2 rounded-xl border border-base-line bg-base-card px-3 py-2">
          <Search className="h-4 w-4 text-texto-dim" />
          <input
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            placeholder="Buscar por e-mail, código da venda ou produto"
            className="w-full bg-transparent text-[13px] text-texto outline-none placeholder:text-texto-dim"
          />
        </label>

        {erro ? (
          <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-[13px] text-red-300">
            {erro}
          </p>
        ) : null}

        <div className="space-y-2">
          {!carregando && logs.length === 0 ? (
            <p className="py-10 text-center text-[13px] text-texto-dim">
              Nenhum webhook recebido{filtro !== "todos" || busca ? " com esse filtro" : " ainda"}.
            </p>
          ) : null}

          {logs.map((l) => {
            const r = resultado(l);
            const d = detalhes[l.id];
            const json = d
              ? d.payload
                ? JSON.stringify(d.payload, null, 2)
                : d.corpoBruto ?? "(corpo não guardado)"
              : "";
            return (
              <div key={l.id} className="rounded-xl border border-base-line bg-base-card">
                <button
                  type="button"
                  onClick={() => alternar(l.id)}
                  className="flex w-full items-start gap-3 p-3 text-left"
                >
                  <span
                    className={`mt-0.5 shrink-0 rounded-md px-1.5 py-0.5 font-mono text-[11px] font-bold ${
                      l.httpStatus < 300
                        ? "bg-zap/15 text-zap"
                        : l.httpStatus < 500
                          ? "bg-amber-500/15 text-amber-300"
                          : "bg-red-500/15 text-red-300"
                    }`}
                  >
                    {l.httpStatus}
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                      <span className="text-[13px] font-semibold text-texto">
                        {l.produtoCode ? PRODUTOS[l.produtoCode] ?? l.produtoCode : "—"}
                      </span>
                      {l.statusVenda !== null ? (
                        <span className="rounded-full bg-base-panel px-2 py-0.5 text-[10.5px] text-texto-mute">
                          {STATUS_VENDA[l.statusVenda] ?? `status ${l.statusVenda}`}
                        </span>
                      ) : null}
                      <span className={`rounded-full px-2 py-0.5 text-[10.5px] font-semibold ${COR_TOM[r.tom]}`}>
                        {r.texto}
                      </span>
                    </div>
                    <p className="mt-1 truncate text-[12px] text-texto-mute">
                      {[l.email, l.code].filter(Boolean).join(" · ") || "sem dados da venda"}
                    </p>
                  </div>
                  <div className="shrink-0 text-right">
                    <p className="font-mono text-[11px] text-texto-dim">{DATA.format(new Date(l.recebidoEm))}</p>
                    <p className="mt-0.5 text-[10.5px] text-texto-dim">{l.duracaoMs} ms</p>
                  </div>
                  <ChevronDown
                    className={`mt-0.5 h-4 w-4 shrink-0 text-texto-dim transition ${aberto === l.id ? "rotate-180" : ""}`}
                  />
                </button>

                {aberto === l.id ? (
                  <div className="space-y-2 border-t border-base-line p-3">
                    <div className="grid gap-1 text-[12px] sm:grid-cols-2">
                      <p className="text-texto-dim">
                        IP: <span className="font-mono text-texto-mute">{l.ip || "—"}</span>
                      </p>
                      <p className="text-texto-dim">
                        Resposta:{" "}
                        <span className="font-mono text-texto-mute">{JSON.stringify(l.resposta)}</span>
                      </p>
                    </div>
                    {d ? (
                      <div className="relative">
                        <button
                          type="button"
                          onClick={() => copiar(json)}
                          className="absolute right-2 top-2 flex items-center gap-1 rounded-md border border-base-line bg-base-panel px-2 py-1 text-[11px] text-texto-mute hover:text-texto"
                        >
                          {copiado ? <Check className="h-3 w-3 text-zap" /> : <Copy className="h-3 w-3" />}
                          Copiar
                        </button>
                        <pre className="max-h-[28rem] overflow-auto rounded-lg bg-base p-3 font-mono text-[11.5px] leading-relaxed text-texto-mute">
                          {json}
                        </pre>
                      </div>
                    ) : (
                      <p className="text-[12px] text-texto-dim">Carregando payload…</p>
                    )}
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>

        {temMais ? (
          <button
            type="button"
            disabled={carregando}
            onClick={() => carregar(logs[logs.length - 1]?.id)}
            className="w-full rounded-xl border border-base-line bg-base-panel py-2.5 text-[13px] text-texto-mute hover:text-texto disabled:opacity-50"
          >
            {carregando ? "Carregando…" : "Carregar mais"}
          </button>
        ) : null}
      </main>
    </div>
  );
}
