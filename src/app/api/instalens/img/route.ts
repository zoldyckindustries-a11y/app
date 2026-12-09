import { NextResponse } from "next/server";
import { contaAtual } from "@/lib/sessao";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function hostPermitido(hostname: string): boolean {
  const h = hostname.toLowerCase();
  return (
    h.endsWith(".cdninstagram.com") ||
    h.endsWith(".fbcdn.net") ||
    h.endsWith(".instagram.com")
  );
}

/**
 * Proxy seguro para avatares e thumbnails do CDN do Instagram (que bloqueiam
 * hotlink direto via Cross-Origin-Resource-Policy: same-origin).
 */
export async function GET(req: Request) {
  const conta = await contaAtual();
  if (!conta) {
    return new NextResponse("Não autorizado", { status: 401 });
  }

  const bruto = (new URL(req.url).searchParams.get("u") ?? "").trim();
  let destino: URL;
  try {
    destino = new URL(bruto);
  } catch {
    return new NextResponse("URL inválida", { status: 400 });
  }

  if (destino.protocol !== "https:" || !hostPermitido(destino.hostname)) {
    return new NextResponse("Origem não permitida", { status: 403 });
  }

  try {
    const r = await fetch(destino.toString(), {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15",
      },
    });
    if (!r.ok) {
      return new NextResponse("Imagem indisponível", { status: 502 });
    }
    const contentType = r.headers.get("content-type") ?? "image/jpeg";
    if (!contentType.startsWith("image/")) {
      return new NextResponse("Tipo inválido", { status: 415 });
    }
    const bytes = await r.arrayBuffer();
    return new NextResponse(bytes, {
      status: 200,
      headers: {
        "Content-Type": contentType,
        "Cache-Control": "private, max-age=3600",
      },
    });
  } catch {
    return new NextResponse("Falha ao carregar imagem", { status: 502 });
  }
}
