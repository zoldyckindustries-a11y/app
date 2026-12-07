// Importa da PerfectPay quem já comprou o ZapLens e cria a conta no painel.
//
// O webhook só cobre vendas novas. Este script lê as vendas APROVADAS pela API
// da PerfectPay (POST /api/v1/sales/get) e, para cada comprador do produto
// principal, cria a conta paga com o e-mail e o telefone do checkout. Os
// adicionais aprovados do mesmo cliente entram em plataforma_vendas, que é de
// onde o relatório lê o que foi comprado.
//
// Não envia e-mail. Para mandar o código a alguém, use o /admin
// ("reenviar e-mail") ou `npm run liberar -- --telefone X --enviar`.
//
//   npm run importar                    # simulação: só mostra o que faria
//   npm run importar -- --gravar        # grava no banco
//   npm run importar -- --atualizar     # ignora o cache e busca na API de novo
//   npm run importar -- --desde 2025-06-01
//
// Idempotente: conta que já existe não é recriada (o código e a data de
// criação ficam como estão) e venda já registrada não duplica.

import { createHash } from "node:crypto";
import { build } from "esbuild";
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import { neon } from "@neondatabase/serverless";

const PRINCIPAL = "PPPBFORA";
const ADICIONAIS = new Set(["PPPBFORB", "PPPBFORC", "PPPBFORD", "PPPBFORF", "PPPBFORI"]);
const UPSELL1 = "PPPBFORI"; // Tinder Search
const UPSELL2 = "PPPBFORD"; // Recuperação de Backup

const args = process.argv.slice(2);
const tem = (n) => args.includes(`--${n}`);
const opcao = (n) => {
  const i = args.indexOf(`--${n}`);
  return i === -1 ? undefined : args[i + 1];
};
const gravar = tem("gravar");
const desde = opcao("desde") ?? "2025-01-01";
const ate = new Date(Date.now() + 86_400_000).toISOString().slice(0, 10);

const chave = process.env.PERFECTPAY_API_KEY ?? "";
const url = process.env.DATABASE_URL ?? "";
if (!chave) throw new Error("PERFECTPAY_API_KEY não configurada (.dev.vars)");
if (!url) throw new Error("DATABASE_URL não configurada (.dev.vars)");

const cacheDir = join(process.cwd(), "node_modules", ".cache", "plataforma");
mkdirSync(cacheDir, { recursive: true });
const cacheVendas = join(cacheDir, `perfectpay-vendas-${desde}.json`);

/* ───────────────────── 1. vendas da PerfectPay ─────────────────────── */

const esperar = (ms) => new Promise((r) => setTimeout(r, ms));

async function pagina(n) {
  for (let tentativa = 1; tentativa <= 6; tentativa++) {
    const r = await fetch(`https://app.perfectpay.com.br/api/v1/sales/get?page=${n}`, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${chave}`,
        Accept: "application/json",
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ start_date_sale: desde, end_date_sale: ate, page: n }),
    });
    if (r.status === 429) {
      const espera = 60_000 * tentativa;
      console.log(`  limite da API (429) na página ${n} — esperando ${espera / 1000}s`);
      await esperar(espera);
      continue;
    }
    const j = await r.json();
    if (!r.ok) throw new Error(`API ${r.status}: ${JSON.stringify(j).slice(0, 300)}`);
    return j.sales;
  }
  throw new Error("A PerfectPay continuou bloqueando (429). Tente mais tarde.");
}

let vendas;
if (existsSync(cacheVendas) && !tem("atualizar")) {
  vendas = JSON.parse(readFileSync(cacheVendas, "utf8"));
  console.log(`Usando ${vendas.length} vendas do cache (--atualizar para buscar de novo).`);
} else {
  vendas = [];
  for (let n = 1; ; n++) {
    const s = await pagina(n);
    vendas.push(...s.data);
    process.stdout.write(`\r  página ${n}/${s.total_pages} — ${vendas.length}/${s.total_items} vendas`);
    if (n >= s.total_pages) break;
    await esperar(6_000);
  }
  process.stdout.write("\n");
  writeFileSync(cacheVendas, JSON.stringify(vendas));
}

/* ───────────────────── 2. agrupar por cliente ──────────────────────── */

// A API de vendas devolve `customer` como lista de um item.
const cli = (v) => (Array.isArray(v.customer) ? v.customer[0] : v.customer) ?? {};

function telefone(c = {}) {
  for (const bruto of [c.phone, c.phone_formated_ddi, `${c.phone_area_code ?? ""}${c.phone_number ?? ""}`, c.phone_formated]) {
    let d = String(bruto ?? "").replace(/\D/g, "");
    if (d.length > 11 && d.startsWith("55")) d = d.slice(2);
    if (d.length === 10 || d.length === 11) return d;
  }
  return "";
}
const email = (c = {}) => {
  const e = String(c.email ?? "").trim().toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) ? e : "";
};
const aprovada = (v) => v.sale_status === "approved" || v.sale_status === 2 || v.sale_status_enum === 2;

const aprovadas = vendas.filter(aprovada);
const principais = aprovadas
  .filter((v) => v.product_code === PRINCIPAL)
  .sort((a, b) => String(a.date_approved).localeCompare(String(b.date_approved)));

// Quem comprou sem telefone ganha um identificador "00" + 9 dígitos do
// e-mail (DDD 00 não existe). O login é pelo e-mail, então isso basta.
function telefoneProvisorio(mail) {
  const n = BigInt("0x" + createHash("sha256").update(mail).digest("hex").slice(0, 15)) % 1_000_000_000n;
  return "00" + String(n).padStart(9, "0");
}

const clientes = new Map(); // telefone → { ... }
const porEmail = new Map(); // e-mail → cliente
const pulados = { semEmail: 0 };
let semTelefone = 0;
for (const v of principais) {
  const mail = email(cli(v));
  if (!mail) { pulados.semEmail++; continue; }
  let tel = telefone(cli(v));
  const jaVisto = porEmail.get(mail);
  if (jaVisto) tel = jaVisto.telefone;
  const provisorio = !tel;
  if (provisorio) { tel = telefoneProvisorio(mail); semTelefone++; }
  if (!clientes.has(tel)) {
    clientes.set(tel, {
      telefone: tel,
      provisorio,
      email: mail,
      // A PerfectPay costuma devolver o e-mail no full_name — aí fica sem nome.
      nome: /@/.test(String(cli(v).full_name ?? "")) ? "" : String(cli(v).full_name ?? "").trim(),
      aprovadoEm: v.date_approved ? new Date(v.date_approved.replace(" ", "T") + "-03:00") : null,
      vendas: [],
    });
  }
  clientes.get(tel).vendas.push(v);
  porEmail.set(mail, clientes.get(tel));
}

// Adicionais: casam pelo telefone e, se não bater, pelo e-mail.
let adicionaisSemDono = 0;
for (const v of aprovadas.filter((v) => ADICIONAIS.has(v.product_code))) {
  const c = clientes.get(telefone(cli(v))) ?? porEmail.get(email(cli(v)));
  if (c) c.vendas.push(v);
  else adicionaisSemDono++;
}

const contagem = {};
for (const v of vendas) {
  const k = `${v.product_code} · ${v.sale_status}`;
  contagem[k] = (contagem[k] ?? 0) + 1;
}

console.log(`\nVendas lidas: ${vendas.length} (${desde} → ${ate})`);
console.table(contagem);
console.log(`ZapLens aprovadas: ${principais.length}`);
console.log(`Clientes únicos a importar: ${clientes.size}`);
console.log(`  com telefone: ${clientes.size - semTelefone}, sem telefone (identificador provisório): ${semTelefone}`);
console.log(`  com adicionais: ${[...clientes.values()].filter((c) => c.vendas.some((v) => ADICIONAIS.has(v.product_code))).length}`);
console.log(`Pulados — sem e-mail: ${pulados.semEmail}`);
console.log(`Adicionais aprovados sem compra do ZapLens (ignorados): ${adicionaisSemDono}`);

if (!gravar) {
  console.log("\nSimulação — nada foi gravado. Rode com --gravar para importar.");
  process.exit(0);
}

/* ───────────────────── 3. gravar no banco ──────────────────────────── */

const wasmModulo = {
  name: "wasm-module",
  setup(b) {
    b.onResolve({ filter: /\.wasm\?module$/ }, (a) => ({
      path: resolve(a.resolveDir, a.path.replace(/\?module$/, "")),
      namespace: "wasm-module",
    }));
    b.onLoad({ filter: /.*/, namespace: "wasm-module" }, (a) => ({
      contents:
        `import { readFileSync } from "node:fs";\n` +
        `export default new WebAssembly.Module(readFileSync(${JSON.stringify(a.path)}));`,
      loader: "js",
    }));
  },
};
const saida = join(cacheDir, "lib-importar.mjs");
await build({
  entryPoints: [join(process.cwd(), "scripts", "lib-entrada.ts")],
  bundle: true,
  format: "esm",
  platform: "node",
  external: ["redis", "@neondatabase/serverless", "@prisma/*"],
  plugins: [wasmModulo],
  outfile: saida,
  logLevel: "warning",
});
const { registrarVenda } = await import(pathToFileURL(saida).href);
const sql = neon(url);

let novas = 0, existentes = 0, vendasGravadas = 0, falhas = 0;
for (const c of clientes.values()) {
  const codigos = new Set(c.vendas.map((v) => v.product_code));
  try {
    const r = await registrarVenda({
      telefone: c.telefone,
      email: c.email,
      comprador: c.nome,
      vendaCode: c.vendas[0].transaction_token,
      principal: true,
      upsell1: codigos.has(UPSELL1),
      upsell2: codigos.has(UPSELL2),
    });
    if (!r) throw new Error("registrarVenda devolveu vazio");
    if (c.provisorio) {
      await sql`update plataforma_contas set telefone_provisorio = true where telefone = ${c.telefone}`;
    }
    if (r.nova) {
      novas++;
      // O prazo de 7 dias conta da compra, não da importação.
      if (c.aprovadoEm && !Number.isNaN(c.aprovadoEm.getTime())) {
        await sql`update plataforma_contas set criado_em = ${c.aprovadoEm} where telefone = ${c.telefone}`;
      }
    } else {
      existentes++;
    }
    for (const v of c.vendas) {
      const linhas = await sql`
        insert into plataforma_vendas (code, status, telefone, email, produto_code, payload)
        values (${v.transaction_token}, 2, ${c.telefone}, ${c.email}, ${v.product_code},
                ${JSON.stringify({ origem: "importacao-api", product_code: v.product_code, date_approved: v.date_approved })})
        on conflict (code, status) do nothing
        returning code`;
      vendasGravadas += linhas.length;
    }
  } catch (e) {
    falhas++;
    console.error(`  falha em ${c.telefone.slice(0, 2)}*****${c.telefone.slice(-2)}:`, e.message);
  }
}

console.log(`\nImportação concluída.`);
console.log(`  contas novas: ${novas}`);
console.log(`  já existiam:  ${existentes}`);
console.log(`  vendas registradas: ${vendasGravadas}`);
console.log(`  falhas: ${falhas}`);
console.log(`Nenhum e-mail foi enviado.`);
