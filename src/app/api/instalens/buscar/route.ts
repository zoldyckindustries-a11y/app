import { NextResponse } from "next/server";
import type { Prisma } from "@/generated/prisma/client";
import { bancoConfigurado, prisma } from "@/lib/db";
import { contaAtual } from "@/lib/sessao";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const APIFY_ENDPOINT =
  "https://api.apify.com/v2/acts/dami_studio~instagram-profile-scraper/run-sync-get-dataset-items";

const CACHE_DIAS = (() => {
  const n = Number((process.env.INSTALENS_CACHE_DIAS ?? "").trim());
  return Number.isFinite(n) && n > 0 ? n : 7;
})();
const CACHE_TTL_MS = CACHE_DIAS * 24 * 60 * 60 * 1000;

function limparUsername(bruto: string): string {
  let u = (bruto ?? "").trim();
  u = u.replace(/^https?:\/\/(www\.)?instagram\.com\//i, "");
  u = u.replace(/^@+/, "");
  u = u.split(/[/?#]/)[0] ?? "";
  return u.trim().toLowerCase();
}

function proxyImg(url?: string | null): string {
  const limpa = (url ?? "").trim();
  if (!limpa || !limpa.startsWith("https://")) return "";
  return `/api/instalens/img?u=${encodeURIComponent(limpa)}`;
}

function bytesParaBase64(bytes: Uint8Array): string {
  let binario = "";
  const bloco = 0x8000;
  for (let i = 0; i < bytes.length; i += bloco) {
    binario += String.fromCharCode(...bytes.subarray(i, i + bloco));
  }
  return btoa(binario);
}

/**
 * Baixa a imagem do CDN do Instagram e converte em data URI base64 para
 * persistir no banco de cache sem expirar quando o link assinado do IG vencer.
 */
async function baixarComoBase64(
  url?: string | null,
  limiteBytes = 350_000
): Promise<string> {
  const limpa = (url ?? "").trim();
  if (!limpa || !limpa.startsWith("https://")) return "";

  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), 8000);
    const r = await fetch(limpa, {
      signal: controller.signal,
      headers: {
        "User-Agent":
          "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15",
      },
    }).finally(() => clearTimeout(timer));

    if (!r.ok) return proxyImg(limpa);
    const contentType = (r.headers.get("content-type") ?? "image/jpeg")
      .split(";")[0]
      .trim();
    if (!contentType.startsWith("image/")) return "";

    const buf = new Uint8Array(await r.arrayBuffer());
    if (buf.byteLength === 0 || buf.byteLength > limiteBytes) {
      return proxyImg(limpa);
    }

    return `data:${contentType};base64,${bytesParaBase64(buf)}`;
  } catch {
    return proxyImg(limpa);
  }
}

export interface PerfilInstagram {
  username: string;
  fullName: string;
  biography: string;
  followersCount: number;
  followsCount: number;
  postsCount: number;
  verified: boolean;
  isPrivate: boolean;
  profilePicUrl: string;
  externalUrl: string;
  highlightReelCount: number;
  posts: {
    id: string;
    imageUrl: string;
    likesCount: number;
    commentsCount: number;
    caption: string;
    isVideo: boolean;
  }[];
  relatedProfiles: {
    username: string;
    fullName: string;
    profilePicUrl: string;
    isVerified: boolean;
  }[];
}

export async function POST(req: Request) {
  const conta = await contaAtual();
  if (!conta) {
    return NextResponse.json({ erro: "Não autenticado." }, { status: 401 });
  }

  let corpo: { username?: string };
  try {
    corpo = await req.json();
  } catch {
    return NextResponse.json({ erro: "Requisição inválida." }, { status: 400 });
  }

  const username = limparUsername(String(corpo.username ?? ""));
  if (!/^[a-z0-9._]{1,30}$/.test(username)) {
    return NextResponse.json(
      { erro: "Digite um @usuário válido do Instagram." },
      { status: 400 }
    );
  }

  // 1. Tenta ler do cache no Postgres antes de gastar créditos no Apify
  const usarBanco = bancoConfigurado();
  if (usarBanco) {
    try {
      const cached = await prisma().cacheInstagram.findUnique({
        where: { username },
      });
      if (cached && Date.now() - cached.atualizadoEm.getTime() < CACHE_TTL_MS) {
        return NextResponse.json({
          ok: true,
          cache: true,
          perfil: cached.dados as unknown as PerfilInstagram,
        });
      }
    } catch (erro) {
      console.error("[instalens/buscar] falha ao ler cache:", erro);
    }
  }

  // 2. Não estava em cache (ou expirou): consulta o Apify
  const token = (process.env.APIFY_TOKEN ?? "").trim();
  if (!token) {
    return NextResponse.json(
      { erro: "APIFY_TOKEN não configurado no servidor." },
      { status: 503 }
    );
  }

  try {
    const resposta = await fetch(
      `${APIFY_ENDPOINT}?token=${encodeURIComponent(token)}&timeout=45`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ usernames: [username] }),
      }
    );

    if (!resposta.ok) {
      const texto = await resposta.text().catch(() => "");
      console.error(
        "[instalens/buscar] Apify erro:",
        resposta.status,
        texto.slice(0, 200)
      );
      return NextResponse.json(
        { erro: "Não foi possível consultar esse perfil agora. Tente novamente." },
        { status: 502 }
      );
    }

    const itens = (await resposta.json()) as Record<string, unknown>[];
    const item = Array.isArray(itens) ? itens[0] : null;

    if (!item || item.ok === false || !item.username) {
      return NextResponse.json(
        { erro: "Perfil não encontrado no Instagram. Confira o @ digitado." },
        { status: 404 }
      );
    }

    const postsBrutos = Array.isArray(item.latestPosts)
      ? (item.latestPosts as Record<string, unknown>[]).slice(0, 6)
      : [];
    const relacionadosBrutos = Array.isArray(item.relatedProfiles)
      ? (item.relatedProfiles as Record<string, unknown>[]).slice(0, 5)
      : [];

    // 3. Converte a foto de perfil (e miniaturas) em base64 em paralelo
    const [fotoPrincipalB64, postsComFoto, relacionadosComFoto] =
      await Promise.all([
        baixarComoBase64(
          String(item.profilePicUrl ?? item.profilePicUrlHD ?? ""),
          400_000
        ),
        Promise.all(
          postsBrutos.map(async (p, idx) => ({
            id: String(p.id ?? p.shortCode ?? idx),
            imageUrl: await baixarComoBase64(
              String(p.thumbnailUrl ?? p.displayUrl ?? p.imageUrl ?? ""),
              220_000
            ),
            likesCount: Number(p.likesCount ?? 0) || 0,
            commentsCount: Number(p.commentsCount ?? 0) || 0,
            caption: String(p.caption ?? "").slice(0, 90),
            isVideo: Boolean(p.type === "Video" || p.isVideo),
          }))
        ),
        Promise.all(
          relacionadosBrutos.map(async (r) => ({
            username: String(r.username ?? ""),
            fullName: String(r.fullName ?? ""),
            profilePicUrl: await baixarComoBase64(
              String(r.profilePicUrl ?? ""),
              120_000
            ),
            isVerified: Boolean(r.isVerified ?? r.verified),
          }))
        ),
      ]);

    const usernameFinal = limparUsername(String(item.username ?? username)) || username;
    const perfil: PerfilInstagram = {
      username: usernameFinal,
      fullName: String(item.fullName ?? ""),
      biography: String(item.biography ?? ""),
      followersCount: Number(item.followersCount ?? 0) || 0,
      followsCount: Number(item.followsCount ?? 0) || 0,
      postsCount: Number(item.postsCount ?? 0) || 0,
      verified: Boolean(item.verified ?? item.isVerified),
      isPrivate: Boolean(item.private ?? item.isPrivate),
      profilePicUrl: fotoPrincipalB64,
      externalUrl: String(item.externalUrl ?? ""),
      highlightReelCount: Number(item.highlightReelCount ?? 0) || 0,
      posts: postsComFoto,
      relatedProfiles: relacionadosComFoto,
    };

    // 4. Salva no banco para reutilizar em futuras pesquisas sem gastar créditos
    if (usarBanco) {
      const dadosJson = perfil as unknown as Prisma.InputJsonValue;
      await prisma()
        .cacheInstagram.upsert({
          where: { username: usernameFinal },
          create: { username: usernameFinal, dados: dadosJson },
          update: { dados: dadosJson },
        })
        .catch((erro) =>
          console.error("[instalens/buscar] falha ao gravar cache:", erro)
        );
    }

    return NextResponse.json({ ok: true, cache: false, perfil });
  } catch (erro) {
    console.error("[instalens/buscar] falha:", erro);
    return NextResponse.json(
      { erro: "Erro ao consultar o Instagram. Tente novamente em instantes." },
      { status: 500 }
    );
  }
}
