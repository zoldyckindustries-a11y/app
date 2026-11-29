// Configuração do Prisma CLI (migrate, generate, studio).
//
// O Prisma 7 não lê .env sozinho. Os segredos locais ficam em .dev.vars —
// e NÃO em .env/.env.local: o build do OpenNext copia qualquer .env* da pasta
// para dentro do worker.js, senha do banco inclusive. Em CI/Cloudflare as
// variáveis já vêm do ambiente.
//
// As migrations usam DIRECT_URL (conexão sem "-pooler"): o pooler do Neon
// trabalha em modo transação e atrapalha o advisory lock do `migrate`.
// A aplicação usa DATABASE_URL (com pooler) — ver src/lib/db.ts.
import { existsSync } from "node:fs";
import { defineConfig } from "prisma/config";

if (existsSync(".dev.vars")) process.loadEnvFile(".dev.vars");

export default defineConfig({
  schema: "prisma/schema.prisma",
  migrations: { path: "prisma/migrations" },
  datasource: {
    url: process.env.DIRECT_URL || process.env.DATABASE_URL || "",
  },
});
