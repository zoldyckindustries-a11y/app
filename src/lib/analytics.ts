// Analytics do painel, gravado no D1 (binding ANALYTICS em wrangler.jsonc).
//
// Quem entra, por onde entrou (e-mail, link do e-mail, pós-compra) e quais
// produtos abriu. Só o /admin lê isso — nada aqui vai para o navegador.
//
// Gravar NUNCA pode quebrar a página: sem D1 (next dev sem binding, por
// exemplo) ou com erro, o evento é descartado e a requisição segue normal.
// No Worker a escrita roda em `waitUntil`, então não atrasa a resposta.

import { getCloudflareContext } from "@opennextjs/cloudflare";
import type { Conta } from "./conta";

export type TipoEvento =
  | "login"
  | "senha"
  | "link_email"
  | "entrada_auto"
  | "produto";

/** O pedaço da API do D1 que usamos (evita depender de @cloudflare/workers-types). */
interface D1Statement {
  bind(...valores: unknown[]): D1Statement;
  run(): Promise<unknown>;
  all<T = Record<string, unknown>>(): Promise<{ results: T[] }>;
  first<T = Record<string, unknown>>(): Promise<T | null>;
}
export interface D1 {
  prepare(sql: string): D1Statement;
  batch(stmts: D1Statement[]): Promise<{ results: unknown[] }[]>;
}

interface Contexto {
  db: D1 | null;
  esperar: (p: Promise<unknown>) => void;
  /** request.cf: localização que a Cloudflare anexa a toda requisição. */
  cf: { country?: string; city?: string; regionCode?: string; region?: string } | null;
}

function contexto(): Contexto {
  try {
    const { env, ctx, cf } = getCloudflareContext();
    const db = (env as unknown as { ANALYTICS?: D1 }).ANALYTICS ?? null;
    return { db, esperar: (p) => ctx.waitUntil(p), cf: (cf as Contexto["cf"]) ?? null };
  } catch {
    return { db: null, esperar: () => {}, cf: null };
  }
}

/** O banco de analytics, ou null se este ambiente não tem o binding. */
export function bancoAnalytics(): D1 | null {
  return contexto().db;
}

function dispositivo(ua: string): string {
  if (/ipad|tablet/i.test(ua)) return "tablet";
  if (/mobi|android|iphone/i.test(ua)) return "celular";
  return ua ? "computador" : "";
}

/** Lê IP, país, cidade e aparelho dos cabeçalhos que a Cloudflare manda. */
function dadosDaRequisicao(h: Headers) {
  const ua = h.get("user-agent") ?? "";
  const decod = (v: string | null) => {
    try {
      return v ? decodeURIComponent(v) : null;
    } catch {
      return v;
    }
  };
  return {
    ip: (h.get("cf-connecting-ip") ?? h.get("x-forwarded-for")?.split(",")[0] ?? "").trim() || null,
    pais: h.get("cf-ipcountry"),
    cidade: decod(h.get("cf-ipcity")),
    estado: decod(h.get("cf-region")),
    dispositivo: dispositivo(ua) || null,
    userAgent: ua.slice(0, 300) || null,
  };
}

/**
 * Registra um evento. Não lança erro e não espera a escrita terminar.
 *
 * `headers` vem de `req.headers` nos route handlers ou de `await headers()`
 * nas páginas.
 */
export function registrarEvento(
  tipo: TipoEvento,
  headers: Headers,
  dados: {
    conta?: Pick<Conta, "telefone" | "email" | "comprador" | "demo"> | null;
    produto?: string | null;
    origem?: string | null;
  } = {}
): void {
  const { db, esperar, cf } = contexto();
  if (!db || dados.conta?.demo) return;

  const r = dadosDaRequisicao(headers);
  const telefone = dados.conta?.telefone ?? null;

  const escrita = db
    .prepare(
      `INSERT INTO eventos
         (criado_em, tipo, telefone, email, nome, produto, origem,
          ip, pais, cidade, estado, dispositivo, user_agent)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    )
    .bind(
      Date.now(),
      tipo,
      telefone,
      dados.conta?.email || null,
      dados.conta?.comprador || null,
      dados.produto || null,
      dados.origem || null,
      r.ip,
      r.pais ?? cf?.country ?? null,
      r.cidade ?? cf?.city ?? null,
      r.estado ?? cf?.regionCode ?? cf?.region ?? null,
      r.dispositivo,
      r.userAgent
    )
    .run()
    .catch((erro) => console.error("[analytics] falha ao gravar:", erro));

  esperar(escrita);
}
