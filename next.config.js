const path = require("node:path");

/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "pps.whatsapp.net" },
      { protocol: "https", hostname: "**.cdninstagram.com" },
      { protocol: "https", hostname: "**.fna.fbcdn.net" },
    ],
  },

  // Evita o aviso de "multiple lockfiles": a raiz é esta pasta.
  outputFileTracingRoot: __dirname,

  // O client do Prisma (runtime "cloudflare") importa o compilador de queries
  // como `import("./query_compiler_fast_bg.wasm?module")`. O webpack do Next
  // não sabe fazer isso, então:
  //   • build de produção → o import fica EXTERNO, com caminho absoluto. O
  //     OpenNext marca `.wasm?module` para o wrangler, que empacota o WASM
  //     como módulo do Worker (único jeito aceito pela Cloudflare).
  //   • next dev → scripts/wasm-module-loader.cjs lê o arquivo e entrega o
  //     mesmo WebAssembly.Module no Node.
  webpack(config, { dev, isServer }) {
    if (!isServer) return config;

    if (dev) {
      config.module.rules.unshift({
        test: /\.wasm$/,
        resourceQuery: /module/,
        type: "javascript/auto",
        use: [path.join(__dirname, "scripts", "wasm-module-loader.cjs")],
      });
    } else {
      const anteriores = config.externals ?? [];
      config.externals = [
        ({ request, context }, callback) => {
          if (request && /\.wasm\?module$/.test(request) && context) {
            const absoluto = path.resolve(context, request.replace(/\?module$/, ""));
            return callback(null, `import ${absoluto.replace(/\\/g, "/")}?module`);
          }
          callback();
        },
        ...(Array.isArray(anteriores) ? anteriores : [anteriores]),
      ];
    }
    return config;
  },
};

module.exports = nextConfig;

// `next dev`: deixa getCloudflareContext() funcionar localmente, com os
// bindings do wrangler.jsonc (o D1 de analytics vira um SQLite local em
// .wrangler/). Rode `npx wrangler d1 migrations apply app-analytics --local`
// uma vez para criar a tabela.
if (process.argv.includes("dev")) {
  require("@opennextjs/cloudflare").initOpenNextCloudflareForDev();
}
