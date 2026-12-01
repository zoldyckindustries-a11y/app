import { cookies } from "next/headers";

export const COOKIE_ADMIN = "plataforma_admin";
const ADMIN_SESSAO_MS = 7 * 24 * 60 * 60 * 1000;
const codificador = new TextEncoder();

export function adminConfigurado(): boolean {
  return Boolean((process.env.ADMIN_SENHA ?? "").trim());
}

function iguais(a: string, b: string): boolean {
  if (!a || a.length !== b.length) return false;
  let dif = 0;
  for (let i = 0; i < a.length; i++) {
    dif |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return dif === 0;
}

export function verificarSenhaAdmin(senha: string): boolean {
  const esperada = (process.env.ADMIN_SENHA ?? "").trim();
  if (!esperada) return false;
  return iguais(senha, esperada);
}

async function assinar(texto: string, segredo: string): Promise<string> {
  const chave = await crypto.subtle.importKey(
    "raw",
    codificador.encode(segredo),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = await crypto.subtle.sign("HMAC", chave, codificador.encode(texto));
  return Array.from(new Uint8Array(sig), (b) =>
    b.toString(16).padStart(2, "0")
  ).join("");
}

export async function criarCookieAdmin(): Promise<string> {
  const segredo = (process.env.ADMIN_SENHA ?? "").trim();
  if (!segredo) throw new Error("ADMIN_SENHA não configurada");
  const expira = String(Date.now() + ADMIN_SESSAO_MS);
  const assinatura = await assinar(expira, segredo);
  return `${expira}.${assinatura}`;
}

export async function adminAutenticado(): Promise<boolean> {
  const segredo = (process.env.ADMIN_SENHA ?? "").trim();
  if (!segredo) return false;

  const valor = (await cookies()).get(COOKIE_ADMIN)?.value ?? "";
  const [expira, assinatura] = valor.split(".");
  if (!expira || !assinatura) return false;

  const expiraMs = Number(expira);
  if (!Number.isFinite(expiraMs) || expiraMs <= Date.now()) return false;

  const esperada = await assinar(expira, segredo);
  return iguais(assinatura, esperada);
}
