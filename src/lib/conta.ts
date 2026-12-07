// Contas, senhas, sessões e liberações de acesso — tudo via Prisma.
//
// A conta é do COMPRADOR e nasce do postback da PerfectPay, não da visita.
// `pago` é o portão: sem ele nenhuma porta abre, nem com senha certa.
//
// O login é telefone (ou e-mail) + SENHA. O código de 6 dígitos que vai no
// e-mail de entrega deixou de ser a credencial de entrada: ele serve para o
// primeiro acesso (criar a senha) e para recuperar a senha esquecida.
//
// `criadoEm` continua sendo o campo mais delicado: é a âncora do prazo de
// liberação e nenhum caminho daqui o reescreve.

import { Prisma } from "@/generated/prisma/client";
import type { Conta as LinhaConta } from "@/generated/prisma/client";
import { LEAD_KEY_PREFIX, SESSAO_DIAS } from "./config";
import { ehDuplicado, prisma } from "./db";
import { conectar as conectarRedis, redisConfigurado } from "./redis";
import { conferirSenha, conferirSenhaFalsa, gerarHashSenha, gerarToken, sha256 } from "./senha";

export interface Conta {
  /** Telefone do comprador, só dígitos. É a chave da conta e o login. */
  telefone: string;
  /** E-mail do comprador, vindo do checkout. Também serve de login. */
  email: string;
  /** Nome do comprador, como está na PerfectPay. */
  comprador: string;

  /** Nome do ALVO, como o lead digitou no funil. Assunto do dossiê. */
  nome: string;
  cidade: string;
  estado: string;
  /** Telefone do ALVO — o número consultado, exibido no dossiê. */
  alvoTelefone: string;

  /** Código de 6 dígitos: primeiro acesso e recuperação de senha. */
  codigo: string;
  /** Epoch ms da PRIMEIRA entrada. Âncora do prazo — nunca é reescrito. */
  criadoEm: number;

  /** A pessoa já criou a senha? O hash em si nunca sai desta camada. */
  temSenha: boolean;

  /** Venda principal aprovada. Sem isto, nenhuma porta abre. */
  pago: boolean;
  upsell1: boolean;
  upsell2: boolean;

  /** true só na conta de demonstração do acesso livre local (src/lib/dev.ts). */
  demo?: boolean;
}

export function apenasDigitos(valor: string): string {
  return (valor ?? "").replace(/\D/g, "");
}

/**
 * Telefone válido para servir de chave: 10 ou 11 dígitos (fixo ou celular
 * com DDD), aceitando o 55 na frente.
 */
export function normalizarTelefone(bruto: string): string {
  let d = apenasDigitos(bruto);
  if (d.length > 11 && d.startsWith("55")) d = d.slice(2);
  return d.length === 10 || d.length === 11 ? d : "";
}

/**
 * Conta de quem comprou sem telefone: a chave é "00" + 9 dígitos tirados do
 * e-mail. DDD 00 não existe, então nunca colide com um número real.
 */
export function telefoneEhProvisorio(telefone: string): boolean {
  return /^00\d{9}$/.test(telefone ?? "");
}

/** "00" + 9 dígitos do SHA-256 do e-mail. O importador usa a mesma conta. */
export async function telefoneProvisorio(email: string): Promise<string> {
  const hex = await sha256(normalizarEmail(email));
  const n = BigInt("0x" + hex.slice(0, 15)) % BigInt(1_000_000_000);
  return "00" + String(n).padStart(9, "0");
}

/**
 * De quem é a venda: o telefone do checkout; sem ele, a conta que já existe
 * com aquele e-mail; sem nenhuma, o identificador provisório do e-mail.
 */
export async function resolverTelefone(
  telefone: string,
  email: string
): Promise<{ telefone: string; provisorio: boolean }> {
  const tel = normalizarTelefone(telefone);
  if (tel) return { telefone: tel, provisorio: false };
  const mail = normalizarEmail(email);
  if (!mail) return { telefone: "", provisorio: false };
  const existente = await prisma().conta.findFirst({
    where: { email: mail },
    orderBy: { criadoEm: "asc" },
    select: { telefone: true, telefoneProvisorio: true },
  });
  if (existente) return { telefone: existente.telefone, provisorio: existente.telefoneProvisorio };
  return { telefone: await telefoneProvisorio(mail), provisorio: true };
}

export function normalizarEmail(bruto: string): string {
  const e = (bruto ?? "").trim().toLowerCase();
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e) && e.length <= 254 ? e : "";
}

/** Código de 4 dígitos numéricos, aleatório de verdade (não Math.random). */
export function gerarCodigo(): string {
  const bytes = new Uint8Array(4);
  crypto.getRandomValues(bytes);
  const n = new DataView(bytes.buffer).getUint32(0) % 10_000;
  return String(n).padStart(4, "0");
}

/** Uma linha do Prisma virando `Conta` — sem o hash da senha. */
function paraConta(linha: LinhaConta | null): Conta | null {
  if (!linha) return null;
  const criadoEm = linha.criadoEm.getTime();
  // criado_em corrompido destravaria o relatório antes da hora.
  if (!Number.isFinite(criadoEm)) return null;
  return {
    telefone: linha.telefone,
    email: linha.email,
    comprador: linha.comprador,
    nome: linha.nome,
    cidade: linha.cidade,
    estado: linha.estado,
    alvoTelefone: linha.alvoTelefone,
    codigo: linha.codigo,
    criadoEm,
    temSenha: Boolean(linha.senhaHash),
    pago: linha.pago,
    upsell1: linha.upsell1,
    upsell2: linha.upsell2,
  };
}

export async function lerConta(telefone: string): Promise<Conta | null> {
  const tel = normalizarTelefone(telefone);
  if (!tel) return null;
  return paraConta(await prisma().conta.findUnique({ where: { telefone: tel } }));
}

/** Conta pelo `lid` do funil — usada pela entrada automática pós-compra. */
export async function contaPorLid(lid: string): Promise<Conta | null> {
  const id = (lid ?? "").trim();
  if (!/^[A-Za-z0-9_-]{4,64}$/.test(id)) return null;
  return paraConta(
    await prisma().conta.findFirst({
      where: { lid: id, pago: true },
      orderBy: { criadoEm: "desc" },
    })
  );
}

/**
 * Conta pelo telefone do ALVO, para a entrada automática pelo cookie.
 * Se o mesmo número foi consultado por duas pessoas, devolve a conta paga
 * mais recente — e é por isso que o `lid`, que é exato, é tentado antes.
 */
export async function contaPorAlvo(telefone: string): Promise<Conta | null> {
  const tel = normalizarTelefone(telefone);
  if (!tel) return null;
  return paraConta(
    await prisma().conta.findFirst({
      where: { alvoTelefone: tel, pago: true },
      orderBy: { criadoEm: "desc" },
    })
  );
}

/* ─────────────────────────── login com senha ────────────────────────── */

/**
 * Confere login (telefone OU e-mail) + senha. Devolve a conta, ou null.
 *
 * Null para tudo que dá errado — conta inexistente, senha errada, conta sem
 * senha criada, pagamento não aprovado — e sempre gastando o tempo de um
 * PBKDF2, para nem a mensagem nem o tempo de resposta entregarem quais
 * números ou e-mails têm conta aqui.
 */
export async function autenticar(login: string, senha: string): Promise<Conta | null> {
  const tel = normalizarTelefone(login);
  const email = tel ? "" : normalizarEmail(login);

  const candidatas = tel
    ? await prisma().conta.findMany({ where: { telefone: tel } })
    : email
      ? // O e-mail não é único: a mesma pessoa pode ter comprado com dois
        // telefones. Vale a conta cuja senha bater.
        await prisma().conta.findMany({ where: { email }, take: 5 })
      : [];

  let achou: LinhaConta | null = null;
  for (const c of candidatas) {
    if (c.senhaHash && (await conferirSenha(senha, c.senhaHash)) && !achou) achou = c;
  }
  if (!candidatas.some((c) => c.senhaHash)) await conferirSenhaFalsa(senha);

  return achou?.pago ? paraConta(achou) : null;
}

/**
 * Acesso por telefone + código de 4 dígitos numéricos.
 * Devolve a conta se o código confere e a venda está aprovada.
 */
export async function conferirCodigo(telefone: string, codigo: string): Promise<Conta | null> {
  const tel = normalizarTelefone(telefone);
  const cod = apenasDigitos(codigo);
  if (!tel || cod.length !== 4) return null;
  const linha = await prisma().conta.findUnique({ where: { telefone: tel } });
  if (!linha || !linha.pago) return null;
  // Comparação em tempo constante, mesmo sendo só 4 dígitos.
  let dif = linha.codigo.length ^ cod.length;
  for (let i = 0; i < cod.length; i++) dif |= (linha.codigo.charCodeAt(i) || 0) ^ cod.charCodeAt(i);
  return dif === 0 ? paraConta(linha) : null;
}

/**
 * Login só com o e-mail: a conta paga mais antiga com aquele e-mail.
 */
export async function contaPorEmail(email: string): Promise<Conta | null> {
  const mail = normalizarEmail(email);
  if (!mail) return null;
  const linha = await prisma().conta.findFirst({
    where: { email: mail, pago: true },
    orderBy: { criadoEm: "asc" },
  });
  return paraConta(linha);
}

/**
 * Login por e-mail + código de 4 dígitos.
 *
 * O e-mail não é único (a mesma pessoa pode ter comprado com dois telefones),
 * então confere o código em cada conta paga com aquele e-mail e devolve a
 * primeira que bater — a mais antiga, que é a compra principal.
 */
export async function conferirCodigoPorEmail(email: string, codigo: string): Promise<Conta | null> {
  const mail = normalizarEmail(email);
  const cod = apenasDigitos(codigo);
  if (!mail || cod.length !== 4) return null;
  const linhas = await prisma().conta.findMany({
    where: { email: mail, pago: true },
    orderBy: { criadoEm: "asc" },
    take: 5,
  });
  for (const linha of linhas) {
    let dif = linha.codigo.length ^ cod.length;
    for (let i = 0; i < cod.length; i++) dif |= (linha.codigo.charCodeAt(i) || 0) ^ cod.charCodeAt(i);
    if (dif === 0) return paraConta(linha);
  }
  return null;
}

/**
 * Grava a senha nova e derruba as OUTRAS sessões da conta.
 *
 * Trocar a senha sem encerrar as sessões abertas seria teatro: quem tivesse
 * entrado com a senha antiga continuaria dentro. `manterSessao` é a sessão
 * de quem está trocando, que continua valendo.
 */
export async function definirSenha(
  telefone: string,
  senha: string,
  manterSessao?: string
): Promise<void> {
  const tel = normalizarTelefone(telefone);
  if (!tel) throw new Error("telefone inválido");
  const db = prisma();
  await db.conta.update({
    where: { telefone: tel },
    data: { senhaHash: await gerarHashSenha(senha), senhaDefinidaEm: new Date() },
  });
  const manter = manterSessao ? await sha256(manterSessao) : undefined;
  await db.sessao.deleteMany({
    where: { telefone: tel, ...(manter ? { tokenHash: { not: manter } } : {}) },
  });
}

/** Confere a senha atual de uma conta (para trocar de senha logado). */
export async function senhaConfere(telefone: string, senha: string): Promise<boolean> {
  const tel = normalizarTelefone(telefone);
  if (!tel) return false;
  const linha = await prisma().conta.findUnique({
    where: { telefone: tel },
    select: { senhaHash: true },
  });
  if (!linha?.senhaHash) return conferirSenhaFalsa(senha);
  return conferirSenha(senha, linha.senhaHash);
}

/* ──────────────────────── limite de tentativas ──────────────────────── */

const JANELA_MS = 15 * 60 * 1000;

/**
 * Quantas tentativas erradas cada chave tem direito por janela de 15 min.
 * `conta:` é por telefone/e-mail (protege uma conta de força bruta vinda de
 * vários IPs); `ip:` é por origem (protege contra varrer muitas contas).
 */
const LIMITES: Record<string, number> = { conta: 8, ip: 40 };

export async function bloqueado(chaves: string[]): Promise<boolean> {
  const desde = new Date(Date.now() - JANELA_MS);
  const contagens = await Promise.all(
    chaves.map((chave) =>
      prisma().tentativa.count({ where: { chave, criadaEm: { gt: desde } } })
    )
  );
  return chaves.some((chave, i) => contagens[i] >= (LIMITES[chave.split(":")[0]] ?? 10));
}

export async function registrarFalha(chaves: string[]): Promise<void> {
  const db = prisma();
  await db.tentativa.createMany({ data: chaves.map((chave) => ({ chave })) });
  // Varre o que já saiu da janela. Não precisa esperar.
  db.tentativa
    .deleteMany({ where: { criadaEm: { lt: new Date(Date.now() - JANELA_MS) } } })
    .catch((erro) => console.error("[tentativas] limpeza falhou:", erro));
}

/** Acertou: zera o contador daquela conta (o do IP continua). */
export async function limparFalhas(chave: string): Promise<void> {
  await prisma().tentativa.deleteMany({ where: { chave } });
}

/* ─────────────────────── criação pelo postback ──────────────────────── */

export interface DadosVenda {
  /** Telefone do comprador — a chave. */
  telefone: string;
  email?: string;
  comprador?: string;
  /** Dados do alvo, quando o `lid` do funil chegou junto. */
  alvoNome?: string;
  alvoTelefone?: string;
  cidade?: string;
  estado?: string;
  lid?: string;
  vendaCode?: string;
  /** Qual oferta foi aprovada. */
  principal?: boolean;
  upsell1?: boolean;
  upsell2?: boolean;
  /** `telefone` é o identificador provisório (comprou sem telefone). */
  telefoneProvisorio?: boolean;
}

/**
 * Cria ou atualiza a conta a partir de uma venda aprovada.
 *
 * As três flags são aditivas: o upsell chega em um postback separado e não
 * pode apagar o que já estava lá. `criado_em`, o código, a senha e os dados
 * do alvo nunca são sobrescritos por um postback posterior.
 */
export async function registrarVenda(
  dados: DadosVenda
): Promise<{ conta: Conta; nova: boolean } | null> {
  const tel = normalizarTelefone(dados.telefone);
  if (!tel) return null;

  const db = prisma();
  const campos = {
    email: (dados.email ?? "").trim().toLowerCase(),
    // A PerfectPay manda o e-mail no full_name quando o checkout não pede nome.
    comprador: /@/.test(dados.comprador ?? "") ? "" : (dados.comprador ?? "").trim(),
    nome: (dados.alvoNome ?? "").trim(),
    cidade: (dados.cidade ?? "").trim(),
    estado: (dados.estado ?? "").trim(),
    alvoTelefone: normalizarTelefone(dados.alvoTelefone ?? ""),
  };

  try {
    const criada = await db.conta.create({
      data: {
        telefone: tel,
        ...campos,
        telefoneProvisorio: dados.telefoneProvisorio === true,
        codigo: gerarCodigo(),
        pago: dados.principal === true,
        upsell1: dados.upsell1 === true,
        upsell2: dados.upsell2 === true,
        vendaCode: dados.vendaCode ?? null,
        lid: dados.lid ?? null,
      },
    });
    const conta = paraConta(criada);
    if (conta) return { conta, nova: true };
  } catch (erro) {
    // Já existia (ou duas entregas chegaram juntas): cai na soma abaixo.
    if (!ehDuplicado(erro)) throw erro;
  }

  // Uma instrução só, para ser atômica sem transação (o adapter HTTP do Neon
  // não tem): flags com OR, textos só preenchem o que estava vazio.
  const atualizadas = await db.$executeRaw(Prisma.sql`
    update plataforma_contas set
      email         = case when email         = '' then ${campos.email}        else email         end,
      comprador     = case when comprador     = '' then ${campos.comprador}    else comprador     end,
      nome          = case when nome          = '' then ${campos.nome}         else nome          end,
      cidade        = case when cidade        = '' then ${campos.cidade}       else cidade        end,
      estado        = case when estado        = '' then ${campos.estado}       else estado        end,
      alvo_telefone = case when alvo_telefone = '' then ${campos.alvoTelefone} else alvo_telefone end,
      lid        = coalesce(lid, ${dados.lid ?? null}),
      venda_code = coalesce(venda_code, ${dados.vendaCode ?? null}),
      pago    = pago    or ${dados.principal === true},
      upsell1 = upsell1 or ${dados.upsell1 === true},
      upsell2 = upsell2 or ${dados.upsell2 === true}
    where telefone = ${tel}`);
  if (!atualizadas) return null;

  const conta = await lerConta(tel);
  return conta ? { conta, nova: false } : null;
}

/**
 * Tira o acesso de uma venda estornada, devolvida ou com chargeback.
 * Só derruba o que aquela venda pagou.
 */
export async function revogarVenda(
  telefone: string,
  alvo: "principal" | "upsell1" | "upsell2"
): Promise<void> {
  const tel = normalizarTelefone(telefone);
  if (!tel) return;
  const db = prisma();
  await db.conta.updateMany({ where: { telefone: tel }, data: { [alvo === "principal" ? "pago" : alvo]: false } });
  if (alvo === "principal") {
    await db.sessao.deleteMany({ where: { telefone: tel } });
  }
}

/* ───────────────────────── registro de venda ────────────────────────── */

/** Guarda o postback cru e diz se ele é novo (chave: code + status). */
export async function registrarPostback(dados: {
  code: string;
  status: number;
  telefone?: string;
  email?: string;
  produtoCode?: string;
  /** Variante do HMAC que bateu, ou null. Ver src/lib/assinatura.ts. */
  assinatura?: string | null;
  payload: unknown;
}): Promise<boolean> {
  try {
    await prisma().venda.create({
      data: {
        code: dados.code,
        status: dados.status,
        telefone: dados.telefone || null,
        email: dados.email || null,
        produtoCode: dados.produtoCode || null,
        assinatura: dados.assinatura ?? null,
        payload: (dados.payload ?? {}) as Prisma.InputJsonValue,
      },
    });
    return true;
  } catch (erro) {
    if (ehDuplicado(erro)) return false;
    throw erro;
  }
}

/* ───────────────────────────── sessões ──────────────────────────────── */

const TOKEN_SESSAO = /^[a-f0-9]{64}$/;

/**
 * Abre uma sessão e devolve o token para o cookie.
 * No banco fica só o SHA-256 do token.
 */
export async function criarSessao(telefone: string): Promise<string> {
  const tel = normalizarTelefone(telefone);
  if (!tel) throw new Error("telefone inválido");
  const token = gerarToken();
  const db = prisma();
  await db.sessao.create({
    data: {
      tokenHash: await sha256(token),
      telefone: tel,
      expiraEm: new Date(Date.now() + SESSAO_DIAS * 86_400_000),
    },
  });
  // Postgres não tem TTL; o login é o lugar certo para varrer as vencidas.
  db.sessao
    .deleteMany({ where: { expiraEm: { lt: new Date() } } })
    .catch((erro) => console.error("[sessao] limpeza falhou:", erro));
  return token;
}

export async function contaDaSessao(token: string): Promise<Conta | null> {
  const limpo = (token ?? "").trim();
  if (!TOKEN_SESSAO.test(limpo)) return null;
  const sessao = await prisma().sessao.findUnique({
    where: { tokenHash: await sha256(limpo) },
    include: { conta: true },
  });
  if (!sessao || sessao.expiraEm.getTime() <= Date.now() || !sessao.conta.pago) return null;
  return paraConta(sessao.conta);
}

export async function encerrarSessao(token: string): Promise<void> {
  const limpo = (token ?? "").trim();
  if (!TOKEN_SESSAO.test(limpo)) return;
  await prisma().sessao.deleteMany({ where: { tokenHash: await sha256(limpo) } });
}

/* ──────────────────────── link mágico do e-mail ─────────────────────── */

/** Cria o token do link de acesso enviado por e-mail. Vale 30 dias. */
export async function criarLinkAcesso(telefone: string): Promise<string> {
  const tel = normalizarTelefone(telefone);
  if (!tel) throw new Error("telefone inválido");
  const token = gerarToken();
  await prisma().acesso.create({
    data: { token, telefone: tel, expiraEm: new Date(Date.now() + 30 * 86_400_000) },
  });
  return token;
}

/**
 * Troca o token do link por uma conta. Marca `usado_em` no primeiro uso,
 * mas continua aceitando até expirar (o e-mail é reaberto em outro aparelho).
 */
export async function contaPorLinkAcesso(token: string): Promise<Conta | null> {
  const limpo = (token ?? "").trim();
  if (!/^[a-f0-9]{64}$/.test(limpo)) return null;
  const db = prisma();
  const acesso = await db.acesso.findUnique({ where: { token: limpo }, include: { conta: true } });
  if (!acesso || acesso.expiraEm.getTime() <= Date.now()) return null;
  if (!acesso.usadoEm) {
    await db.acesso.update({ where: { token: limpo }, data: { usadoEm: new Date() } });
  }
  return acesso.conta.pago ? paraConta(acesso.conta) : null;
}

/* ─────────────────── retrato deixado pelo funil ─────────────────────── */

export interface RetratoLead {
  nome: string;
  telefone: string;
  cidade: string;
  estado: string;
}

/** Lê o retrato que o funil gravou sob `upsell:lead:<lid>` (Redis, opcional). */
export async function retratoPorLid(lid: string): Promise<RetratoLead | null> {
  const id = (lid ?? "").trim();
  if (!/^[A-Za-z0-9_-]{4,64}$/.test(id)) return null;
  if (!redisConfigurado()) return null;
  try {
    const redis = await conectarRedis();
    const bruto = await redis.get(`${LEAD_KEY_PREFIX}${id}`);
    if (!bruto) return null;
    const d = JSON.parse(bruto);
    return {
      nome: String(d?.nome ?? ""),
      telefone: String(d?.telefone ?? ""),
      cidade: String(d?.cidade ?? ""),
      estado: String(d?.estado ?? ""),
    };
  } catch {
    return null;
  }
}
