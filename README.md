# Plataforma — área do cliente

Terceiro projeto da esteira. O funil (`zaplens.online`) vende, o upsell
(`upsell.zaplens.online`) oferece o adicional, e **aqui** é onde a pessoa
entra depois de pagar para acompanhar o relatório.

Roda na porta **3002** (`npm run dev`), para subir junto com os outros dois
sem conflito de porta.

---

## A regra dos 7 dias

Parte do relatório abre na hora. O resto abre **7 dias depois da primeira
entrada** — não da data do pagamento. A âncora é o campo `criadoEm` da conta,
gravado uma única vez e nunca reescrito; se ele fosse atualizado a cada
visita, o prazo reiniciaria sozinho e o relatório nunca abriria.

O prazo mora em um lugar só:

```ts
// src/lib/config.ts
export const PRAZO_DIAS = 7;
```

E uma função só decide o que está aberto (`src/lib/liberacao.ts`). A página, a
contagem regressiva e o filtro de conteúdo usam todas ela — com o cálculo
repetido em dois lugares, um deles acabaria mostrando cadeado numa seção cujo
conteúdo já tinha ido para o navegador.

> **O bloqueio é no servidor, não no CSS.** Uma seção fechada chega ao
> navegador com `conteudo: null` (`src/lib/relatorio.ts`). Não existe texto
> desfocado para alguém revelar pelo inspetor — o conteúdo simplesmente não
> sai do servidor antes da hora.

Quais seções são prévia e quais esperam está em `SECOES`, no mesmo arquivo:
é o campo `previa`.

---

## Como a pessoa entra

A conta nasce do **postback da PerfectPay** (`/api/perfectpay`), nunca da
visita. Antes era o contrário, e por isso qualquer pessoa que tivesse passado
pelo funil entrava — tendo pago ou não. Hoje `pago = false` fecha todas as
portas.

A chave da conta é o **telefone do comprador**, o que ele digitou no
checkout: é o único identificador que sempre chega no postback. O alvo
(`nome`, `alvo_telefone`) é assunto do dossiê, não identidade.

### Login com senha

O login é **telefone ou e-mail + senha** (`/entrar`). A senha nunca vai para o
banco: fica só o hash PBKDF2-SHA256 com 100.000 iterações e sal aleatório
(`src/lib/senha.ts`, Web Crypto, que roda igual no Node e no Worker). A sessão
é um token aleatório no cookie `httpOnly`; no banco fica só o SHA-256 dele.

| Porta | Quando serve |
|---|---|
| Redirect pós-compra (`/api/entrada`) | Instantâneo. Casa o cookie/lid do funil com a conta paga |
| Link mágico (`/e/<token>`) | O e-mail de entrega. Um clique, de qualquer aparelho, 30 dias |
| Telefone/e-mail + senha (`/entrar`) | O login de sempre, em qualquer aparelho |
| Telefone + código de 6 dígitos (`/criar-senha`) | Primeiro acesso em outro aparelho e "esqueci a senha" |
| `npm run liberar` | Suporte e vendas anteriores ao webhook |

Quem entra pelo redirect ou pelo link mágico e ainda não tem senha é levado a
`/definir-senha` antes de ver o relatório. Com sessão aberta, a mesma página
troca a senha (pedindo a atual). Trocar ou recuperar a senha encerra as outras
sessões da conta.

O código de 6 dígitos não é mais credencial de entrada: serve só para criar ou
recuperar a senha, junto com o telefone da compra.

**Força bruta:** `plataforma_tentativas` conta erros por conta (8 por 15 min) e
por IP (40 por 15 min); passou disso, a resposta é 429. A mensagem de erro é a
mesma para conta inexistente, senha errada, conta sem senha e venda não
aprovada, e o tempo de resposta também (um PBKDF2 roda mesmo sem conta), para
não entregar quais números ou e-mails têm conta aqui.

---

## Postback da PerfectPay

Registrar em **Ferramentas > Webhook - Vendas**, formato "PerfectPay", com os
eventos de aprovação, cancelamento, estorno e chargeback:

```
https://app.zaplens.online/api/perfectpay?k=<PERFECTPAY_CHAVE_URL>
```

A chave na URL é a autenticação principal: a [documentação oficial](https://app.perfectpay.com.br/docs/api/webhooks)
diz que o `token` do payload é um identificador estático e **não autentica o
envio**. O `token` é conferido como segunda camada quando `PERFECTPAY_TOKEN`
está definido. Existe também um `X-Webhook-Signature`, mas a doc pública não
traz o algoritmo — quando ele for confirmado, entra como terceira camada.

O que o endpoint faz, em ordem:

1. Confere a chave da URL e o token.
2. Grava o payload cru em `plataforma_vendas`, com chave `(code, status)`. A
   PerfectPay reentrega o mesmo evento e avisa para **não** deduplicar só por
   `code` — a mesma venda muda de status legitimamente. Repetição sai aqui
   com `{ repetido: true }`.
3. Status 6, 7 ou 9 (cancelado, estornado, chargeback) tira o acesso
   **daquela oferta**: um estorno de upsell não fecha o relatório principal.
4. Status 2 (aprovado) cria ou soma a conta. As flags são aditivas e
   `criado_em` nunca é reescrito — senão a compra do upsell reiniciaria os
   7 dias.
5. Envia o e-mail de acesso, se houver Resend configurado. A falha do e-mail
   não derruba a resposta: devolver erro faria a PerfectPay reentregar uma
   venda já processada.

**Os códigos de produto são do painel, não do código.** Um produto não
mapeado não vira acesso por engano — fica registrado para configuração.
Depois da primeira venda real de cada oferta:

```bash
npm run liberar -- --produtos    # mostra os product.code já recebidos
```

e cole em `PERFECTPAY_PRODUTO_PRINCIPAL` / `_UPSELL1` / `_UPSELL2`.

### A esteira inteira

O redirect pós-compra de cada produto segue a esteira; a **entrega** de todos
eles aponta para a plataforma.

| Produto | Entrega | Redirect pós-compra |
|---|---|---|
| Principal | `app.zaplens.online` | upsell 1 |
| Upsell 1 | `app.zaplens.online` | upsell 2 |
| Upsell 2 | `app.zaplens.online` | `app.zaplens.online` |

A recusa dos upsells não é configuração de painel: é o
`NEXT_PUBLIC_DECLINE_URL` do projeto `pelezika-upsell`. Ele carimba
`?lid=&t=&n=` no destino, então apontá-lo para a plataforma dá a melhor
entrada possível — melhor que o redirect da PerfectPay, que vai fixo e sem
parâmetros.

---

## Liberar acesso na mão

O postback só dispara em venda nova — a PerfectPay não reenvia o passado.
Quem comprou antes do webhook existir precisa deste script:

```bash
npm run liberar -- --telefone 43999998888 --email joao@x.com --nome "João Pedro" --alvo 43999992222 --alvo-nome "Maria" --upsell1 --enviar

npm run liberar -- --ver 43999998888     # consulta a conta e o código
npm run liberar -- --telefone X --link   # gera link de entrada (p/ WhatsApp)
npm run liberar -- --vendas              # últimos postbacks recebidos
```

Ele usa as mesmas funções da aplicação, compiladas na hora com esbuild: um
segundo caminho de escrita seria um segundo conjunto de regras para divergir,
e aqui se escreve em conta de cliente.

---

## Dados

Contas e sessões em **Postgres** (Neon), acessado pelo **Prisma 7**
(`prisma/schema.prisma`). O retrato do lead continua no Redis
do funil, porque quem escreve ali é outro projeto.

| Onde | O que guarda |
|---|---|
| `plataforma_contas` | telefone do comprador (PK), e-mail, dados do alvo, código, `senha_hash`, `pago`, `upsell1`, `upsell2` e **`criado_em`** |
| `plataforma_sessoes` | SHA-256 do token (PK), telefone, `expira_em` (180 dias) |
| `plataforma_tentativas` | erros de login/código, para o limite de tentativas |
| `plataforma_acessos` | token do link mágico do e-mail, `expira_em` (30 dias) |
| `plataforma_vendas` | postback cru da PerfectPay, chave `(code, status)` |
| `upsell:lead:<lid>` (Redis do funil) | retrato gravado pelo funil — só leitura aqui |

O esquema mora em `prisma/schema.prisma`, e as mudanças entram por migration
(`prisma/migrations`):

```bash
npm run db:migrate:dev -- --name minha-mudanca   # cria e aplica (desenvolvimento)
npm run db:migrate                               # aplica as pendentes (produção)
npm run db:studio                                # navegar nos dados
```

O client é gerado em `src/generated/prisma` (fora do git) pelo `postinstall`
e pelo `build:next`. O gerador usa `runtime = "cloudflare"`: o compilador de
queries é WASM, importado como `.wasm?module`, que é o único jeito que o
Worker aceita. O `next.config.js` deixa esse import para o wrangler no build
de produção, e no `next dev` o `scripts/wasm-module-loader.cjs` lê o mesmo
arquivo no Node.

O adapter é o `PrismaNeonHttp`: cada query é uma requisição HTTP ao Neon,
porque o Worker não tem socket TCP, e por ser stateless ele não deixa conexão
pendurada entre requisições. Ele não tem transação interativa, então o que
precisa ser atômico (somar as flags da venda) é uma instrução SQL só.

Duas observações sobre o que é obrigatório e o que não é:

- **`DATABASE_URL` não é opcional.** É onde moram as contas, as sessões e a
  data que destrava o relatório. Sem ela a plataforma não sobe de pé — e isso
  é proposital, porque a alternativa seria um prazo que a pessoa reinicia
  limpando os cookies.
- **`REDIS_URL` é opcional.** Serve só para o `?lid=` buscar o retrato
  completo do lead. Sem ela a entrada automática cai no cookie `upsell_lead`,
  que o funil grava em `.zaplens.online` e já traz telefone e nome.

`criado_em` tem DEFAULT e nenhum caminho de UPDATE no código toca nele — é a
âncora do prazo. A conta é criada com `create`; se ela já existe (chave
duplicada), a venda cai no UPDATE que só soma, sem sobrescrever a âncora, o
código nem a senha.

Postgres não tem TTL, então a sessão guarda `expira_em`: a leitura filtra por
`expira_em > now()` e o login aproveita a ida ao banco para varrer as
vencidas.

---

## Configuração

**Localmente os segredos ficam em `.dev.vars`, nunca em `.env` ou
`.env.local`.** O build do OpenNext copia qualquer arquivo `.env*` da pasta
para dentro do `worker.js`, e foi assim que a senha do banco foi parar no
bundle publicado. O `.dev.vars` é lido pelo `npm run dev`, pelo Prisma CLI,
pelo `npm run liberar` e pelo `npm run preview`, mas não entra no build.

```bash
cp .dev.vars.example .dev.vars   # e preencha
npm install                      # também gera o client do Prisma
npm run db:migrate               # cria as tabelas no banco
npm run dev                      # http://localhost:3002
```

```env
DATABASE_URL=...                 # obrigatório (Neon, connection string -pooler)
DIRECT_URL=...                   # só local/CI: a mesma sem "-pooler", para as migrations
PERFECTPAY_CHAVE_URL=...         # obrigatório — segredo na URL do webhook
PERFECTPAY_PRODUTO_PRINCIPAL=... # código da oferta principal
PERFECTPAY_PRODUTO_UPSELL1=...   # código do upsell 1
PERFECTPAY_PRODUTO_UPSELL2=...   # código do upsell 2
RESEND_API_KEY=...               # opcional — sem ele a conta nasce, só não envia
EMAIL_REMETENTE=...              # remetente verificado no Resend
URL_APP=...                      # base dos links do e-mail
REDIS_URL=...                    # opcional, só para o retrato do lead via ?lid=
NEXT_PUBLIC_URL_VENDAS=...       # destino de quem chega sem ter comprado
```

Em produção, os segredos vão para o Worker:

```bash
npx wrangler secret put DATABASE_URL
npx wrangler secret put PERFECTPAY_CHAVE_URL
npx wrangler secret put RESEND_API_KEY     # opcional
npx wrangler secret put REDIS_URL          # opcional
```

---

## O conteúdo do relatório

Fica isolado em **`src/lib/conteudo-exemplo.ts`**, e só ali. Trocar o
relatório é trocar aquele objeto: o login, a sessão, o prazo, o cadeado e a
contagem continuam funcionando sem nenhuma alteração.

O que está lá hoje é conteúdo de exemplo, marcado como tal, para o sistema
poder ser testado de ponta a ponta antes de existir o material definitivo.

---

## Deploy

Mesmo padrão dos outros dois projetos:

```bash
npm run build              # next build + bundle do Worker
npm run deploy:cloudflare  # só publica
npm run deploy             # os dois
```

Antes do primeiro deploy contra um banco novo, aplique as migrations
(`npm run db:migrate`). Para testar o Worker no runtime da Cloudflare sem
publicar: `npm run preview` (http://localhost:8787, lê o `.dev.vars`).

`build` é o build do Worker, não só o `next build` — é o que o Workers Builds
chama por padrão. O `next build` puro ficou em `build:next`, e
`open-next.config.ts` aponta para ele via `config.buildCommand` para não
entrar em recursão.

O Worker se chama `app`, e `wrangler.jsonc` declara
`app.zaplens.online`. O subdomínio importa: é ele que mantém a plataforma sob
`.zaplens.online` e faz o cookie do funil chegar aqui.

---

## Rodar localmente sem login

Com banco e login de verdade, `npm run dev` pede login como em produção. Para
ver o relatório sem conta (e sem banco), ligue a **conta de demonstração** no
`.dev.vars`:

```env
PLATAFORMA_ACESSO_LIVRE=1   # / e /relatorio abrem direto, sem login
PLATAFORMA_DEV_DIAS=8       # relatório inteiro aberto (ver seção abaixo)
PLATAFORMA_DEV_NOME=Maria   # nome exibido no relatório
PLATAFORMA_DEV_UPSELLS=0    # visão de quem comprou só o principal
```

Quem decide é `src/lib/dev.ts`, e o portão tem duas trancas para o bypass não
escapar para produção:

| Contexto | Abre sem login? |
|---|---|
| `npm run dev` | só com `PLATAFORMA_ACESSO_LIVRE=1` |
| build de produção | só com `PLATAFORMA_ACESSO_LIVRE=1` **e** host local |
| `app.zaplens.online` | nunca — o host nunca é local |

Para testar o login de verdade localmente, crie uma conta paga com
`npm run liberar -- --telefone 11999999999 --email voce@x.com` (ele mostra o
código) e crie a senha em `/criar-senha`.

---

## Testar a liberação sem esperar 7 dias

Com a conta de demonstração, basta `PLATAFORMA_DEV_DIAS=8` no `.dev.vars`: a conta de
demonstração nasce com `criadoEm` já no passado e o relatório aparece inteiro.

Com uma conta real, o prazo é medido a partir de `criado_em` — empurre a data
para trás com um UPDATE:

```sql
update plataforma_contas
   set criado_em = now() - interval '8 days'
 where telefone = '43999999999';
```

Ou mude `PRAZO_DIAS` para `0` em `src/lib/config.ts` enquanto desenvolve.
