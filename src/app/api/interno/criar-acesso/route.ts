import { NextResponse } from "next/server";
import {
  criarLinkAcesso,
  normalizarEmail,
  normalizarTelefone,
  registrarVenda,
} from "@/lib/conta";
import { bancoConfigurado } from "@/lib/db";
import { emailConfigurado, enviarAcesso } from "@/lib/email";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function chavesIguais(a: string, b: string): boolean {
  if (!a || a.length !== b.length) return false;
  let dif = 0;
  for (let i = 0; i < a.length; i++) {
    dif |= a.charCodeAt(i) ^ b.charCodeAt(i);
  }
  return dif === 0;
}

function extrairChave(req: Request): string {
  const auth = req.headers.get("authorization") ?? "";
  if (auth.toLowerCase().startsWith("bearer ")) {
    return auth.slice(7).trim();
  }
  const header = req.headers.get("x-api-key") ?? "";
  if (header) return header.trim();
  return (new URL(req.url).searchParams.get("k") ?? "").trim();
}

/**
 * Rota secreta para criar usuário (telefone + código de 4 dígitos) e enviar
 * as credenciais de acesso por e-mail via Resend.
 *
 * Autenticação: variável `API_SECRETA_CHAVE` enviada em
 * `Authorization: Bearer <chave>`, header `x-api-key` ou query `?k=<chave>`.
 */
export async function POST(req: Request) {
  const segredo = (process.env.API_SECRETA_CHAVE ?? "").trim();
  if (!segredo) {
    console.error("[interno/criar-acesso] API_SECRETA_CHAVE não configurada");
    return NextResponse.json(
      { erro: "API_SECRETA_CHAVE não configurada no servidor." },
      { status: 503 }
    );
  }

  const enviada = extrairChave(req);
  if (!chavesIguais(enviada, segredo)) {
    return NextResponse.json({ erro: "Não autorizado." }, { status: 401 });
  }

  if (!bancoConfigurado()) {
    return NextResponse.json(
      { erro: "Banco de dados não configurado." },
      { status: 503 }
    );
  }

  if (!emailConfigurado()) {
    return NextResponse.json(
      { erro: "Resend não configurado (RESEND_API_KEY / EMAIL_REMETENTE)." },
      { status: 503 }
    );
  }

  let corpo: {
    numero?: string;
    telefone?: string;
    email?: string;
    nome?: string;
    alvoTelefone?: string;
    upsell1?: boolean;
    upsell2?: boolean;
  };
  try {
    corpo = await req.json();
  } catch {
    return NextResponse.json({ erro: "JSON inválido." }, { status: 400 });
  }

  const telefone = normalizarTelefone(String(corpo.numero ?? corpo.telefone ?? ""));
  const email = normalizarEmail(String(corpo.email ?? ""));

  if (!telefone) {
    return NextResponse.json(
      { erro: "Informe um número de telefone válido com DDD (10 ou 11 dígitos)." },
      { status: 400 }
    );
  }
  if (!email) {
    return NextResponse.json(
      { erro: "Informe um e-mail válido." },
      { status: 400 }
    );
  }

  const nome = String(corpo.nome ?? "").trim();
  const alvoTelefone = normalizarTelefone(String(corpo.alvoTelefone ?? "")) || telefone;

  try {
    const resultado = await registrarVenda({
      telefone,
      email,
      comprador: nome,
      alvoNome: nome,
      alvoTelefone,
      principal: true,
      upsell1: corpo.upsell1 === true,
      upsell2: corpo.upsell2 === true,
    });

    if (!resultado) {
      return NextResponse.json(
        { erro: "Não foi possível criar ou atualizar o usuário." },
        { status: 500 }
      );
    }

    const { conta, nova } = resultado;
    const token = await criarLinkAcesso(conta.telefone);
    const origem = new URL(req.url).origin;

    await enviarAcesso({
      email: conta.email || email,
      nome: conta.comprador || conta.nome || nome,
      telefone: conta.telefone,
      codigo: conta.codigo,
      token,
      origem,
    });

    return NextResponse.json(
      {
        ok: true,
        nova,
        usuario: conta.telefone,
        codigo: conta.codigo,
        email: conta.email || email,
        emailEnviado: true,
      },
      { status: nova ? 201 : 200 }
    );
  } catch (erro) {
    console.error("[interno/criar-acesso] falha:", erro);
    return NextResponse.json(
      { erro: "Falha ao criar acesso ou enviar e-mail via Resend." },
      { status: 502 }
    );
  }
}
