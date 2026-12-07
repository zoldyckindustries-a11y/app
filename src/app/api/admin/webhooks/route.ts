import { NextResponse } from "next/server";
import { adminAutenticado } from "@/lib/admin";
import { bancoConfigurado, prisma } from "@/lib/db";
import type { Prisma } from "@/generated/prisma/client";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const POR_PAGINA = 50;

/**
 * Log dos webhooks recebidos (plataforma_webhook_logs).
 *
 *   GET ?q=texto&filtro=todos|aceitos|recusados|erros&antes=<id>   → lista
 *   GET ?id=<id>                                                   → detalhe com payload
 */
export async function GET(req: Request) {
  if (!(await adminAutenticado())) {
    return NextResponse.json({ erro: "Não autorizado." }, { status: 401 });
  }
  if (!bancoConfigurado()) {
    return NextResponse.json({ erro: "Banco não configurado." }, { status: 503 });
  }

  const params = new URL(req.url).searchParams;
  const db = prisma();

  const id = params.get("id");
  if (id) {
    if (!/^\d+$/.test(id)) {
      return NextResponse.json({ erro: "id inválido" }, { status: 400 });
    }
    const log = await db.webhookLog.findUnique({ where: { id: BigInt(id) } });
    if (!log) return NextResponse.json({ erro: "Não encontrado." }, { status: 404 });
    return NextResponse.json({
      log: {
        ...log,
        id: log.id.toString(),
        recebidoEm: log.recebidoEm.getTime(),
      },
    });
  }

  const q = (params.get("q") ?? "").trim();
  const filtro = params.get("filtro") ?? "todos";
  const antes = params.get("antes");

  const where: Prisma.WebhookLogWhereInput = {
    ...(antes && /^\d+$/.test(antes) ? { id: { lt: BigInt(antes) } } : {}),
    ...(filtro === "aceitos" ? { httpStatus: { gte: 200, lt: 300 } } : {}),
    ...(filtro === "recusados" ? { httpStatus: { in: [400, 401, 403] } } : {}),
    ...(filtro === "erros" ? { httpStatus: { gte: 500 } } : {}),
    ...(q
      ? {
          OR: [
            { code: { contains: q, mode: "insensitive" } },
            { email: { contains: q, mode: "insensitive" } },
            { produtoCode: { contains: q, mode: "insensitive" } },
          ],
        }
      : {}),
  };

  const [logs, total, aceitos, recusados, erros] = await Promise.all([
    db.webhookLog.findMany({
      where,
      orderBy: { id: "desc" },
      take: POR_PAGINA + 1,
      select: {
        id: true,
        recebidoEm: true,
        ip: true,
        httpStatus: true,
        resposta: true,
        code: true,
        statusVenda: true,
        produtoCode: true,
        email: true,
        duracaoMs: true,
      },
    }),
    db.webhookLog.count(),
    db.webhookLog.count({ where: { httpStatus: { gte: 200, lt: 300 } } }),
    db.webhookLog.count({ where: { httpStatus: { in: [400, 401, 403] } } }),
    db.webhookLog.count({ where: { httpStatus: { gte: 500 } } }),
  ]);

  const temMais = logs.length > POR_PAGINA;
  return NextResponse.json({
    logs: logs.slice(0, POR_PAGINA).map((l) => ({
      ...l,
      id: l.id.toString(),
      recebidoEm: l.recebidoEm.getTime(),
    })),
    temMais,
    contagem: { total, aceitos, recusados, erros },
  });
}
