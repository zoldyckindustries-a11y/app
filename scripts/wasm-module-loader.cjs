// Loader do webpack usado SÓ no `next dev`.
//
// O client do Prisma gerado com `runtime = "cloudflare"` carrega o compilador
// de queries com `import("./query_compiler_fast_bg.wasm?module")` — sintaxe do
// wrangler, que entrega um WebAssembly.Module pronto. No Worker isso é
// obrigatório (lá não se pode compilar WASM a partir de bytes em runtime).
//
// No Node do `next dev` não existe esse tipo de import, então aqui o arquivo
// vira um módulo JS que lê o .wasm do disco e devolve o mesmo
// WebAssembly.Module. No build de produção este loader não entra: o import
// fica intacto para o OpenNext/wrangler (ver next.config.js).
module.exports = function wasmModuleLoader() {
  const caminho = JSON.stringify(this.resourcePath);
  return `const fs = require("node:fs");
module.exports = new WebAssembly.Module(fs.readFileSync(${caminho}));
module.exports.default = module.exports;`;
};
