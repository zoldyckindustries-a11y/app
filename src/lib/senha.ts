// Hash de senha e de tokens.
//
// PBKDF2-SHA256 pela Web Crypto (crypto.subtle), que existe igual no Node e
// no Worker da Cloudflare — bcrypt/argon2 nativos não rodam no Worker.
//
// 100.000 iterações é o máximo que o runtime da Cloudflare aceita para
// PBKDF2; acima disso ele recusa a chamada. O número fica gravado no próprio
// hash, então dá para subir no futuro sem invalidar as senhas antigas.

const ITERACOES = 100_000;
const BYTES_SAL = 16;
const BYTES_HASH = 32;
const PREFIXO = "pbkdf2_sha256";

export const SENHA_MIN = 8;
export const SENHA_MAX = 128;

const codificador = new TextEncoder();

function paraBase64(bytes: Uint8Array): string {
  let s = "";
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s);
}

function deBase64(texto: string): Uint8Array {
  const s = atob(texto);
  const bytes = new Uint8Array(s.length);
  for (let i = 0; i < s.length; i++) bytes[i] = s.charCodeAt(i);
  return bytes;
}

function paraHex(bytes: ArrayBuffer | Uint8Array): string {
  return Array.from(new Uint8Array(bytes), (b) => b.toString(16).padStart(2, "0")).join("");
}

/** Comparação em tempo constante (não para no primeiro byte diferente). */
function iguais(a: Uint8Array, b: Uint8Array): boolean {
  if (a.length !== b.length) return false;
  let dif = 0;
  for (let i = 0; i < a.length; i++) dif |= a[i] ^ b[i];
  return dif === 0;
}

async function derivar(senha: string, sal: Uint8Array, iteracoes: number): Promise<Uint8Array> {
  const chave = await crypto.subtle.importKey(
    "raw",
    codificador.encode(senha.normalize("NFKC")),
    "PBKDF2",
    false,
    ["deriveBits"]
  );
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", hash: "SHA-256", salt: sal as BufferSource, iterations: iteracoes },
    chave,
    BYTES_HASH * 8
  );
  return new Uint8Array(bits);
}

/** Problema com a senha escolhida, ou "" se ela serve. */
export function validarSenha(senha: string): string {
  if (typeof senha !== "string" || senha.length < SENHA_MIN) {
    return `A senha precisa ter pelo menos ${SENHA_MIN} caracteres.`;
  }
  if (senha.length > SENHA_MAX) {
    return `A senha pode ter no máximo ${SENHA_MAX} caracteres.`;
  }
  if (/^\d+$/.test(senha) || new Set(senha).size < 4) {
    return "Essa senha é fácil demais de adivinhar. Misture letras e números.";
  }
  return "";
}

/** `pbkdf2_sha256$<iterações>$<sal base64>$<hash base64>` */
export async function gerarHashSenha(senha: string): Promise<string> {
  const sal = crypto.getRandomValues(new Uint8Array(BYTES_SAL));
  const hash = await derivar(senha, sal, ITERACOES);
  return `${PREFIXO}$${ITERACOES}$${paraBase64(sal)}$${paraBase64(hash)}`;
}

export async function conferirSenha(senha: string, guardado: string | null): Promise<boolean> {
  if (!guardado || typeof senha !== "string" || senha.length > SENHA_MAX) return false;
  const [prefixo, iter, sal64, hash64] = guardado.split("$");
  const iteracoes = Number(iter);
  if (prefixo !== PREFIXO || !Number.isInteger(iteracoes) || !sal64 || !hash64) return false;
  try {
    const calculado = await derivar(senha, deBase64(sal64), iteracoes);
    return iguais(calculado, deBase64(hash64));
  } catch {
    return false;
  }
}

/**
 * Gasta o mesmo tempo de uma conferência de verdade.
 *
 * Usado quando a conta não existe: sem isto, "telefone inexistente" respondia
 * muito mais rápido que "senha errada", e o tempo de resposta entregaria quais
 * números têm conta.
 */
export async function conferirSenhaFalsa(senha: string): Promise<false> {
  await derivar(String(senha ?? "").slice(0, SENHA_MAX), new Uint8Array(BYTES_SAL), ITERACOES);
  return false;
}

/** Token aleatório em hex (32 bytes = 64 caracteres). */
export function gerarToken(bytes = 32): string {
  return paraHex(crypto.getRandomValues(new Uint8Array(bytes)));
}

/** SHA-256 em hex. É o que vai para o banco no lugar do token da sessão. */
export async function sha256(texto: string): Promise<string> {
  return paraHex(await crypto.subtle.digest("SHA-256", codificador.encode(texto)));
}
