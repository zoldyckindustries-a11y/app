// Conexão com o Postgres (Neon) via Prisma.
//
// O adapter é o `PrismaNeonHttp`: cada query é uma requisição HTTP ao Neon,
// sem socket TCP (que o Worker da Cloudflare não tem) e sem conexão
// pendurada entre requisições. O preço é não haver transação interativa —
// por isso as operações que precisam ser atômicas (somar flags da venda,
// trocar senha) são uma instrução só.
//
// O tipo do client vem do código gerado em src/generated/prisma
// (`npm run db:generate`, que também roda sozinho no `npm install`).
//
// Só servidor: nada daqui pode ir para o navegador. A DATABASE_URL tem a
// senha do banco, e ela não leva o prefixo NEXT_PUBLIC_ justamente para o
// Next nunca embuti-la no JavaScript do cliente.

import { PrismaNeonHttp } from "@prisma/adapter-neon";
import { PrismaClient } from "@/generated/prisma/client";

export class SemBanco extends Error {
  constructor() {
    super("DATABASE_URL não configurada");
    this.name = "SemBanco";
  }
}

export function bancoConfigurado(): boolean {
  return Boolean(process.env.DATABASE_URL);
}

const global = globalThis as unknown as { __prisma?: PrismaClient };

/**
 * O client do Prisma, criado uma vez por processo/isolate.
 *
 * No `next dev` o módulo é recarregado a cada edição; guardar em globalThis
 * evita abrir um client novo a cada hot reload.
 */
export function prisma(): PrismaClient {
  const url = process.env.DATABASE_URL ?? "";
  if (!url) throw new SemBanco();
  if (!global.__prisma) {
    global.__prisma = new PrismaClient({
      adapter: new PrismaNeonHttp(url, {}),
    });
  }
  return global.__prisma;
}

/**
 * Erro de chave duplicada (unique / primary key).
 *
 * O Prisma normalmente devolve P2002, mas com o adapter HTTP do Neon o erro
 * chega com o código do próprio Postgres, 23505. Aceitar só um dos dois fazia
 * o postback repetido da PerfectPay virar 500 em vez de `repetido: true`.
 */
export function ehDuplicado(erro: unknown): boolean {
  const code = (erro as { code?: string } | null)?.code;
  return code === "P2002" || code === "23505";
}
