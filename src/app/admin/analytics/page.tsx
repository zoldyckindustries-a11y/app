import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ArrowLeft,
  BarChart3,
  Laptop,
  LogIn,
  Mail,
  Package,
  Search,
  ShieldCheck,
  Smartphone,
  Users,
} from "lucide-react";
import { ADICIONAIS } from "@/lib/adicionais";
import { adminAutenticado } from "@/lib/admin";
import { bancoAnalytics } from "@/lib/analytics";

export const dynamic = "force-dynamic";

const PERIODOS = [
  { dias: 1, rotulo: "Hoje" },
  { dias: 7, rotulo: "7 dias" },
  { dias: 30, rotulo: "30 dias" },
  { dias: 90, rotulo: "90 dias" },
];

const TIPOS: Record<string, { rotulo: string; cor: string }> = {
  login: { rotulo: "Login pelo e-mail", cor: "bg-zap" },
  link_email: { rotulo: "Clique no link do e-mail", cor: "bg-tick" },
  entrada_auto: { rotulo: "Entrada pós-compra", cor: "bg-alerta" },
  senha: { rotulo: "Criou senha", cor: "bg-texto-mute" },
  produto: { rotulo: "Abriu produto", cor: "bg-perigo" },
};

const NOME_PRODUTO: Record<string, string> = {
  PPPBFORA: "ZapLens",
  ...Object.fromEntries(ADICIONAIS.map((a) => [a.codigo, a.titulo.split(/ [|—] /)[0]])),
};

const DATA = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "America/Sao_Paulo",
});

// Brasília é UTC-3 o ano todo (sem horário de verão desde 2019).
const FUSO_MS = 3 * 60 * 60 * 1000;
const DIA_MS = 24 * 60 * 60 * 1000;

interface Evento {
  id: number;
  criado_em: number;
  tipo: string;
  telefone: string | null;
  email: string | null;
  nome: string | null;
  produto: string | null;
  origem: string | null;
  pais: string | null;
  cidade: string | null;
  estado: string | null;
  dispositivo: string | null;
}

function inicioDoPeriodo(dias: number): number {
  // Meia-noite de Brasília de (dias - 1) dias atrás.
  const agoraBr = Date.now() - FUSO_MS;
  const hojeBr = agoraBr - (agoraBr % DIA_MS);
  return hojeBr - (dias - 1) * DIA_MS + FUSO_MS;
}

function formatarTel(d: string | null): string {
  const n = (d ?? "").replace(/\D/g, "");
  if (!n || /^00\d{9}$/.test(n)) return "";
  if (n.length === 11) return `(${n.slice(0, 2)}) ${n.slice(2, 7)}-${n.slice(7)}`;
  if (n.length === 10) return `(${n.slice(0, 2)}) ${n.slice(2, 6)}-${n.slice(6)}`;
  return n;
}

export default async function PaginaAnalytics({
  searchParams,
}: {
  searchParams: Promise<{ dias?: string; tipo?: string; q?: string }>;
}) {
  if (!(await adminAutenticado())) redirect("/admin");

  const sp = await searchParams;
  const dias = PERIODOS.some((p) => String(p.dias) === sp.dias) ? Number(sp.dias) : 7;
  const tipo = sp.tipo && TIPOS[sp.tipo] ? sp.tipo : "";
  const q = (sp.q ?? "").trim().slice(0, 80);
  const desde = inicioDoPeriodo(dias);

  const db = bancoAnalytics();
  if (!db) {
    return (
      <Moldura>
        <div className="rounded-2xl border border-base-line bg-base-raise p-5 text-[13.5px] text-texto-mute">
          O banco de analytics (D1, binding <code className="font-mono text-texto">ANALYTICS</code>)
          não está disponível neste ambiente.
        </div>
      </Moldura>
    );
  }

  // Filtro da lista de eventos recentes.
  const filtros: string[] = ["criado_em >= ?"];
  const valores: unknown[] = [desde];
  if (tipo) {
    filtros.push("tipo = ?");
    valores.push(tipo);
  }
  if (q) {
    filtros.push("(email LIKE ? OR telefone LIKE ? OR nome LIKE ? OR produto LIKE ?)");
    const like = `%${q}%`;
    valores.push(like, `%${q.replace(/\D/g, "") || q}%`, like, like);
  }

  const [porTipo, pessoas, porDia, produtos, aparelhos, recentes] = await db.batch([
    db
      .prepare(
        `SELECT tipo, COUNT(*) AS n, COUNT(DISTINCT telefone) AS u
           FROM eventos WHERE criado_em >= ? GROUP BY tipo`
      )
      .bind(desde),
    db
      .prepare(
        `SELECT COUNT(DISTINCT telefone) AS u FROM eventos
          WHERE criado_em >= ? AND tipo != 'produto'`
      )
      .bind(desde),
    db
      .prepare(
        `SELECT date((criado_em - ?) / 1000, 'unixepoch') AS dia, tipo, COUNT(*) AS n
           FROM eventos WHERE criado_em >= ? GROUP BY dia, tipo`
      )
      .bind(FUSO_MS, desde),
    db
      .prepare(
        `SELECT produto, COUNT(*) AS n, COUNT(DISTINCT telefone) AS u,
                SUM(CASE WHEN origem = 'email' THEN 1 ELSE 0 END) AS e
           FROM eventos
          WHERE criado_em >= ? AND produto IS NOT NULL
            AND tipo IN ('produto', 'link_email')
          GROUP BY produto ORDER BY n DESC`
      )
      .bind(desde),
    db
      .prepare(
        `SELECT COALESCE(dispositivo, '?') AS dispositivo, COUNT(DISTINCT telefone) AS u
           FROM eventos WHERE criado_em >= ? GROUP BY 1 ORDER BY u DESC`
      )
      .bind(desde),
    db
      .prepare(
        `SELECT id, criado_em, tipo, telefone, email, nome, produto, origem,
                pais, cidade, estado, dispositivo
           FROM eventos WHERE ${filtros.join(" AND ")}
          ORDER BY id DESC LIMIT 150`
      )
      .bind(...valores),
  ]);

  const tipos = porTipo.results as { tipo: string; n: number; u: number }[];
  const totalDe = (t: string) => tipos.find((x) => x.tipo === t)?.n ?? 0;
  const unicosDe = (t: string) => tipos.find((x) => x.tipo === t)?.u ?? 0;
  const pessoasUnicas = (pessoas.results[0] as { u: number } | undefined)?.u ?? 0;
  const listaProdutos = produtos.results as { produto: string; n: number; u: number; e: number }[];
  const listaAparelhos = aparelhos.results as { dispositivo: string; u: number }[];
  const eventos = recentes.results as Evento[];

  // Série por dia, com os dias sem evento zerados.
  const diasSerie: { dia: string; porTipo: Record<string, number>; total: number }[] = [];
  for (let i = 0; i < dias; i++) {
    const dia = new Date(desde - FUSO_MS + i * DIA_MS)
      .toISOString()
      .slice(0, 10);
    diasSerie.push({ dia, porTipo: {}, total: 0 });
  }
  for (const r of porDia.results as { dia: string; tipo: string; n: number }[]) {
    const d = diasSerie.find((x) => x.dia === r.dia);
    if (!d) continue;
    d.porTipo[r.tipo] = r.n;
    d.total += r.n;
  }
  const maxDia = Math.max(1, ...diasSerie.map((d) => d.total));

  const link = (mudar: Record<string, string>) => {
    const p = new URLSearchParams({
      dias: String(dias),
      ...(tipo ? { tipo } : {}),
      ...(q ? { q } : {}),
      ...mudar,
    });
    for (const [k, v] of [...p.entries()]) if (!v) p.delete(k);
    return `/admin/analytics?${p}`;
  };

  return (
    <Moldura>
      {/* Período */}
      <div className="flex flex-wrap gap-1.5">
        {PERIODOS.map((p) => (
          <Link
            key={p.dias}
            href={link({ dias: String(p.dias) })}
            className={`rounded-lg border px-3 py-1.5 text-[12.5px] font-medium transition ${
              p.dias === dias
                ? "border-zap/40 bg-zap/10 text-zap"
                : "border-base-line text-texto-mute hover:text-texto"
            }`}
          >
            {p.rotulo}
          </Link>
        ))}
      </div>

      {/* Números principais */}
      <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <Numero icone={<Users className="h-4 w-4" />} rotulo="Pessoas que entraram" valor={pessoasUnicas} />
        <Numero
          icone={<LogIn className="h-4 w-4" />}
          rotulo="Logins pelo e-mail"
          valor={totalDe("login")}
          sub={`${unicosDe("login")} pessoas`}
        />
        <Numero
          icone={<Mail className="h-4 w-4" />}
          rotulo="Cliques no e-mail"
          valor={totalDe("link_email")}
          sub={`${unicosDe("link_email")} pessoas`}
        />
        <Numero
          icone={<Package className="h-4 w-4" />}
          rotulo="Produtos abertos"
          valor={totalDe("produto")}
          sub={`${unicosDe("produto")} pessoas`}
        />
      </div>

      {/* Por dia */}
      <section className="rounded-2xl border border-base-line bg-base-raise p-4">
        <h2 className="text-[13px] font-bold uppercase tracking-wider text-texto-mute">
          Eventos por dia
        </h2>
        <div className="mt-4 flex h-36 items-end gap-[3px]">
          {diasSerie.map((d) => (
            <div
              key={d.dia}
              className="group relative flex h-full flex-1 flex-col justify-end"
              title={`${d.dia.split("-").reverse().slice(0, 2).join("/")}: ${d.total} eventos\n${Object.entries(
                d.porTipo
              )
                .map(([t, n]) => `${TIPOS[t]?.rotulo ?? t}: ${n}`)
                .join("\n")}`}
            >
              {Object.keys(TIPOS).map((t) =>
                d.porTipo[t] ? (
                  <div
                    key={t}
                    className={`${TIPOS[t].cor} w-full first:rounded-t-sm opacity-85 group-hover:opacity-100`}
                    style={{ height: `${(d.porTipo[t] / maxDia) * 100}%` }}
                  />
                ) : null
              )}
              {d.total === 0 && <div className="h-px w-full bg-base-line" />}
            </div>
          ))}
        </div>
        <div className="mt-1.5 flex justify-between text-[10.5px] text-texto-dim">
          <span>{diasSerie[0]?.dia.split("-").reverse().slice(0, 2).join("/")}</span>
          <span>{diasSerie.at(-1)?.dia.split("-").reverse().slice(0, 2).join("/")}</span>
        </div>
        <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1.5">
          {Object.entries(TIPOS).map(([t, info]) => (
            <span key={t} className="flex items-center gap-1.5 text-[11.5px] text-texto-mute">
              <span className={`h-2 w-2 rounded-full ${info.cor}`} />
              {info.rotulo} <b className="text-texto">{totalDe(t)}</b>
            </span>
          ))}
        </div>
      </section>

      <div className="grid gap-4 sm:grid-cols-[1.6fr_1fr]">
        {/* Produtos */}
        <section className="rounded-2xl border border-base-line bg-base-raise p-4">
          <h2 className="text-[13px] font-bold uppercase tracking-wider text-texto-mute">
            Produtos mais abertos
          </h2>
          {listaProdutos.length === 0 ? (
            <p className="mt-3 text-[13px] text-texto-dim">Nenhum produto aberto no período.</p>
          ) : (
            <ul className="mt-3 space-y-2.5">
              {listaProdutos.map((p) => (
                <li key={p.produto}>
                  <div className="flex items-baseline justify-between gap-2 text-[13px]">
                    <Link href={link({ q: p.produto })} className="truncate text-texto hover:text-zap">
                      {NOME_PRODUTO[p.produto] ?? p.produto}
                    </Link>
                    <span className="shrink-0 tabular-nums text-texto-mute">
                      <b className="text-texto">{p.n}</b> · {p.u} pessoas
                      {p.e > 0 && <span className="text-tick"> · {p.e} via e-mail</span>}
                    </span>
                  </div>
                  <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-base-panel">
                    <div
                      className="h-full rounded-full bg-zap"
                      style={{ width: `${(p.n / listaProdutos[0].n) * 100}%` }}
                    />
                  </div>
                </li>
              ))}
            </ul>
          )}
        </section>

        {/* Aparelhos */}
        <section className="rounded-2xl border border-base-line bg-base-raise p-4">
          <h2 className="text-[13px] font-bold uppercase tracking-wider text-texto-mute">
            Aparelho
          </h2>
          {listaAparelhos.length === 0 ? (
            <p className="mt-3 text-[13px] text-texto-dim">Sem dados no período.</p>
          ) : (
            <ul className="mt-3 space-y-2 text-[13px]">
              {listaAparelhos.map((a) => (
                <li key={a.dispositivo} className="flex items-center justify-between">
                  <span className="flex items-center gap-2 capitalize text-texto">
                    {a.dispositivo === "computador" ? (
                      <Laptop className="h-4 w-4 text-texto-dim" />
                    ) : (
                      <Smartphone className="h-4 w-4 text-texto-dim" />
                    )}
                    {a.dispositivo === "?" ? "Desconhecido" : a.dispositivo}
                  </span>
                  <span className="tabular-nums text-texto-mute">{a.u} pessoas</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      {/* Lista de eventos */}
      <section className="rounded-2xl border border-base-line bg-base-raise p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h2 className="text-[13px] font-bold uppercase tracking-wider text-texto-mute">
            Atividade recente
          </h2>
          <form action="/admin/analytics" className="flex items-center gap-2">
            <input type="hidden" name="dias" value={dias} />
            {tipo && <input type="hidden" name="tipo" value={tipo} />}
            <div className="relative">
              <Search className="pointer-events-none absolute left-2.5 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-texto-dim" />
              <input
                name="q"
                defaultValue={q}
                placeholder="E-mail, telefone, produto"
                className="w-52 rounded-lg border border-base-line bg-base-panel py-1.5 pl-8 pr-2.5 text-[12.5px] text-texto outline-none placeholder:text-texto-dim focus:border-zap/50"
              />
            </div>
          </form>
        </div>

        <div className="mt-3 flex flex-wrap gap-1.5">
          <Link
            href={link({ tipo: "" })}
            className={`rounded-full px-2.5 py-1 text-[11.5px] ${!tipo ? "bg-zap/10 text-zap" : "text-texto-mute hover:text-texto"}`}
          >
            Todos
          </Link>
          {Object.entries(TIPOS).map(([t, info]) => (
            <Link
              key={t}
              href={link({ tipo: t })}
              className={`rounded-full px-2.5 py-1 text-[11.5px] ${tipo === t ? "bg-zap/10 text-zap" : "text-texto-mute hover:text-texto"}`}
            >
              {info.rotulo}
            </Link>
          ))}
          {q && (
            <Link href={link({ q: "" })} className="rounded-full px-2.5 py-1 text-[11.5px] text-alerta">
              limpar busca “{q}” ×
            </Link>
          )}
        </div>

        {eventos.length === 0 ? (
          <p className="mt-4 text-[13px] text-texto-dim">Nenhum evento encontrado.</p>
        ) : (
          <ul className="mt-3 divide-y divide-base-line">
            {eventos.map((ev) => (
              <li key={ev.id} className="flex items-start gap-3 py-2.5">
                <span className={`mt-1.5 h-2 w-2 shrink-0 rounded-full ${TIPOS[ev.tipo]?.cor ?? "bg-texto-dim"}`} />
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-baseline gap-x-2 text-[13px]">
                    <span className="font-medium text-texto">{TIPOS[ev.tipo]?.rotulo ?? ev.tipo}</span>
                    {ev.produto && (
                      <span className="text-zap">{NOME_PRODUTO[ev.produto] ?? ev.produto}</span>
                    )}
                    {ev.origem === "email" && ev.tipo === "produto" && (
                      <span className="rounded bg-tick/15 px-1.5 text-[10.5px] text-tick">via e-mail</span>
                    )}
                  </div>
                  <div className="mt-0.5 truncate text-[12px] text-texto-mute">
                    <Link href={link({ q: ev.email || ev.telefone || "" })} className="hover:text-texto">
                      {[ev.nome, ev.email, formatarTel(ev.telefone)].filter(Boolean).join(" · ") || "—"}
                    </Link>
                  </div>
                  <div className="mt-0.5 text-[11px] text-texto-dim">
                    {[ev.cidade && ev.estado ? `${ev.cidade}/${ev.estado}` : ev.cidade, ev.pais !== "BR" ? ev.pais : null, ev.dispositivo]
                      .filter(Boolean)
                      .join(" · ")}
                  </div>
                </div>
                <span className="shrink-0 text-[11.5px] tabular-nums text-texto-dim">
                  {DATA.format(ev.criado_em)}
                </span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </Moldura>
  );
}

function Moldura({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-dvh pb-16">
      <header className="sticky top-0 z-20 border-b border-base-line bg-base/95 backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-[56rem] items-center justify-between gap-3 px-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-zap" />
            <span className="text-[14px] font-bold tracking-tight text-texto">ZapLens</span>
            <span className="flex items-center gap-1 rounded-full border border-zap/30 bg-zap/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-zap">
              <BarChart3 className="h-3 w-3" />
              Analytics
            </span>
          </div>
          <Link
            href="/admin"
            className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[12px] text-texto-dim transition hover:text-texto"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Voltar
          </Link>
        </div>
      </header>
      <main className="mx-auto w-full max-w-[56rem] space-y-4 px-4 pt-6">{children}</main>
    </div>
  );
}

function Numero({
  icone,
  rotulo,
  valor,
  sub,
}: {
  icone: React.ReactNode;
  rotulo: string;
  valor: number;
  sub?: string;
}) {
  return (
    <div className="rounded-2xl border border-base-line bg-base-raise p-3.5">
      <div className="flex items-center gap-1.5 text-[11.5px] text-texto-mute">
        <span className="text-zap">{icone}</span>
        {rotulo}
      </div>
      <div className="mt-1.5 text-[24px] font-bold tabular-nums leading-none text-texto">
        {valor.toLocaleString("pt-BR")}
      </div>
      {sub && <div className="mt-1 text-[11px] text-texto-dim">{sub}</div>}
    </div>
  );
}
