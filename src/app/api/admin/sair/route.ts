import { NextResponse } from "next/server";
import { COOKIE_ADMIN } from "@/lib/admin";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const resposta = NextResponse.redirect(new URL("/admin", req.url), {
    status: 303,
  });
  resposta.cookies.delete(COOKIE_ADMIN);
  return resposta;
}
