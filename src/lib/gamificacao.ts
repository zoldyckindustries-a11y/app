// Motor de gamificação server-side: XP, níveis, streak, missões, conquistas e jornada de 7 dias.
// Todas as recompensas são persistidas no Postgres com chave única por evento para
// impedir duplicidade ou manipulação pelo cliente.

import type { Conta } from "./conta";
import { bancoConfigurado, ehDuplicado, prisma } from "./db";
import {
  CONQUISTAS,
  ETAPAS_7_DIAS,
  MISSOES,
  calcularNivel,
  montarJornada7Dias,
  type ConquistaEstado,
  type DefinicaoConquista,
  type MissaoEstado,
  type ResultadoAcaoGamificacao,
} from "./gamificacao-tipos";
import type { Liberacao } from "./liberacao";

export * from "./gamificacao-tipos";

function diaSaoPaulo(ts = Date.now()): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone: "America/Sao_Paulo",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(new Date(ts));
}

function ontemSaoPaulo(ts = Date.now()): string {
  return diaSaoPaulo(ts - 86_400_000);
}

async function concederXpIdempotente(
  telefone: string,
  chave: string,
  titulo: string,
  xp: number
): Promise<boolean> {
  if (xp <= 0) return false;
  try {
    await prisma().xpEvento.create({
      data: { telefone, chave, titulo, xp },
    });
    return true;
  } catch (erro) {
    if (ehDuplicado(erro)) return false;
    throw erro;
  }
}

export async function sincronizarGamificacao(
  conta: Conta,
  contexto: {
    liberacao: Liberacao;
    modulosAtivos: number;
  },
  acao?: {
    tipo: "explorar_secao" | "conhecer_modulo" | "resgatar_missao";
    alvo: string;
  }
): Promise<ResultadoAcaoGamificacao> {
  const agora = Date.now();
  const { diaAtual } = montarJornada7Dias(contexto.liberacao, agora);

  if (conta.demo || !bancoConfigurado()) {
    const xpDemo = 250;
    return {
      estado: {
        nivel: calcularNivel(xpDemo),
        streakAtual: 1,
        maiorStreak: 1,
        diasAtivos: 1,
        missoes: MISSOES.map((m) => ({
          ...m,
          progresso: m.id === "primeiro_acesso" ? 1 : 0,
          concluida: m.id === "primeiro_acesso",
          resgatada: m.id === "primeiro_acesso",
          status: m.id === "primeiro_acesso" ? "concluida" : "disponivel",
        })),
        conquistas: CONQUISTAS.map((c) => ({
          ...c,
          desbloqueada: c.id === "primeiro_acesso",
          desbloqueadaEm: c.id === "primeiro_acesso" ? agora : null,
        })),
        historicoXp: [
          { id: "demo-1", titulo: "Primeiro acesso à plataforma", xp: 100, criadoEm: agora },
          { id: "demo-2", titulo: "Check-in diário", xp: 50, criadoEm: agora },
          { id: "demo-3", titulo: "Missão: Primeiro acesso", xp: 100, criadoEm: agora },
        ],
        secoesExploradas: ["resumo"],
        modulosVistos: [],
      },
      xpGanho: 0,
      subiuNivel: false,
      novasConquistas: [],
    };
  }

  const db = prisma();
  const hoje = diaSaoPaulo(agora);
  const ontem = ontemSaoPaulo(agora);

  let gam = await db.gamificacao.findUnique({ where: { telefone: conta.telefone } });
  const nivelAntes = gam?.nivel ?? 1;
  let xpGanho = 0;

  if (!gam) {
    gam = await db.gamificacao.create({
      data: {
        telefone: conta.telefone,
        xp: 0,
        nivel: 1,
        streakAtual: 1,
        maiorStreak: 1,
        ultimoAcessoDia: hoje,
        diasAtivos: 1,
      },
    });
  } else if (gam.ultimoAcessoDia !== hoje) {
    const novoStreak = gam.ultimoAcessoDia === ontem ? gam.streakAtual + 1 : 1;
    gam = await db.gamificacao.update({
      where: { telefone: conta.telefone },
      data: {
        ultimoAcessoDia: hoje,
        streakAtual: novoStreak,
        maiorStreak: Math.max(gam.maiorStreak, novoStreak),
        diasAtivos: gam.diasAtivos + 1,
      },
    });
  }

  // 1. Eventos automáticos idempotentes
  if (await concederXpIdempotente(conta.telefone, "primeiro_acesso", "Primeiro acesso ao ZapLens", 100)) {
    xpGanho += 100;
  }
  if (await concederXpIdempotente(conta.telefone, `checkin:${hoje}`, `Check-in diário (${hoje})`, 50)) {
    xpGanho += 50;
  }
  for (let d = 1; d <= diaAtual; d++) {
    const etapa = ETAPAS_7_DIAS[d - 1];
    if (
      etapa &&
      (await concederXpIdempotente(
        conta.telefone,
        `jornada_dia:${d}`,
        `Jornada Dia ${d}: ${etapa.titulo}`,
        etapa.recompensaXp
      ))
    ) {
      xpGanho += etapa.recompensaXp;
    }
  }

  // 2. Ação explícita do usuário (protegida)
  if (acao?.tipo === "explorar_secao" && /^[a-z0-9_-]{2,32}$/i.test(acao.alvo)) {
    const ok = await concederXpIdempotente(
      conta.telefone,
      `secao:${acao.alvo}`,
      `Seção explorada: ${acao.alvo}`,
      40
    );
    if (ok) xpGanho += 40;
  }

  if (acao?.tipo === "conhecer_modulo" && /^[A-Z0-9_-]{4,24}$/i.test(acao.alvo)) {
    const ok = await concederXpIdempotente(
      conta.telefone,
      `modulo:${acao.alvo.toUpperCase()}`,
      `Módulo inspecionado: ${acao.alvo.toUpperCase()}`,
      35
    );
    if (ok) xpGanho += 35;
  }

  // 3. Ler eventos de XP para derivar contagens reais
  const eventos = await db.xpEvento.findMany({
    where: { telefone: conta.telefone },
    orderBy: { criadoEm: "desc" },
  });

  const secoesExploradas = eventos
    .filter((e) => e.chave.startsWith("secao:"))
    .map((e) => e.chave.slice(6));
  const modulosVistos = eventos
    .filter((e) => e.chave.startsWith("modulo:"))
    .map((e) => e.chave.slice(7));

  const missoesDb = await db.missaoUsuario.findMany({
    where: { telefone: conta.telefone },
  });
  const mapMissoes = new Map(missoesDb.map((m) => [m.missaoId, m]));

  // Calcular progresso real de cada missão
  const progressoPorMissao: Record<string, number> = {
    primeiro_acesso: 1,
    explorar_relatorio: secoesExploradas.length,
    conhecer_modulo: modulosVistos.length,
    retorno_diario: gam.diasAtivos,
    jornada_7_dias: contexto.liberacao.completo ? 7 : diaAtual,
    colecionador_modulos: contexto.modulosAtivos,
  };

  // Resgatar missão se solicitado e elegível
  if (acao?.tipo === "resgatar_missao") {
    const def = MISSOES.find((m) => m.id === acao.alvo);
    const prog = Math.min(def?.meta ?? 0, progressoPorMissao[acao.alvo] ?? 0);
    const ja = mapMissoes.get(acao.alvo);
    if (def && prog >= def.meta && !ja?.resgatada) {
      const ganhou = await concederXpIdempotente(
        conta.telefone,
        `missao:${def.id}`,
        `Missão concluída: ${def.titulo}`,
        def.recompensaXp
      );
      if (ganhou) xpGanho += def.recompensaXp;
      await db.missaoUsuario.upsert({
        where: { telefone_missaoId: { telefone: conta.telefone, missaoId: def.id } },
        create: {
          telefone: conta.telefone,
          missaoId: def.id,
          progresso: prog,
          concluida: true,
          resgatada: true,
        },
        update: { progresso: prog, concluida: true, resgatada: true },
      });
      mapMissoes.set(def.id, {
        telefone: conta.telefone,
        missaoId: def.id,
        progresso: prog,
        concluida: true,
        resgatada: true,
        atualizadaEm: new Date(),
      });
    }
  }

  // Recalcular XP total a partir dos eventos reais
  const eventosAtualizados = xpGanho > 0
    ? await db.xpEvento.findMany({
        where: { telefone: conta.telefone },
        orderBy: { criadoEm: "desc" },
      })
    : eventos;

  const xpTotal = eventosAtualizados.reduce((acc, e) => acc + e.xp, 0);
  const infoNivel = calcularNivel(xpTotal);

  // Verificar novas conquistas
  const conquistasDb = await db.conquistaUsuario.findMany({
    where: { telefone: conta.telefone },
  });
  const mapConquistas = new Map(conquistasDb.map((c) => [c.conquistaId, c]));
  const elegiveis: Record<string, boolean> = {
    primeiro_acesso: true,
    explorador: secoesExploradas.length >= 2,
    ritmo_constante: gam.maiorStreak >= 3,
    sete_dias: contexto.liberacao.completo || diaAtual >= 7,
    colecionador: contexto.modulosAtivos >= 1,
    especialista: infoNivel.nivel >= 5,
    elite: infoNivel.nivel >= 7,
  };

  const novasConquistas: DefinicaoConquista[] = [];
  for (const def of CONQUISTAS) {
    if (elegiveis[def.id] && !mapConquistas.has(def.id)) {
      try {
        const criada = await db.conquistaUsuario.create({
          data: { telefone: conta.telefone, conquistaId: def.id },
        });
        mapConquistas.set(def.id, criada);
        novasConquistas.push(def);
      } catch (erro) {
        if (!ehDuplicado(erro)) throw erro;
      }
    }
  }

  if (gam.xp !== xpTotal || gam.nivel !== infoNivel.nivel) {
    await db.gamificacao.update({
      where: { telefone: conta.telefone },
      data: { xp: xpTotal, nivel: infoNivel.nivel },
    });
  }

  const missoes: MissaoEstado[] = MISSOES.map((def) => {
    const prog = Math.min(def.meta, progressoPorMissao[def.id] ?? 0);
    const concluida = prog >= def.meta;
    const resgatada = Boolean(mapMissoes.get(def.id)?.resgatada);
    const status: MissaoEstado["status"] = resgatada
      ? "concluida"
      : prog > 0
        ? "em_andamento"
        : "disponivel";
    return {
      ...def,
      progresso: prog,
      concluida,
      resgatada,
      status,
    };
  });

  const conquistas: ConquistaEstado[] = CONQUISTAS.map((def) => {
    const reg = mapConquistas.get(def.id);
    return {
      ...def,
      desbloqueada: Boolean(reg),
      desbloqueadaEm: reg ? reg.desbloqueadaEm.getTime() : null,
    };
  });

  return {
    estado: {
      nivel: infoNivel,
      streakAtual: gam.streakAtual,
      maiorStreak: gam.maiorStreak,
      diasAtivos: gam.diasAtivos,
      missoes,
      conquistas,
      historicoXp: eventosAtualizados.slice(0, 25).map((e) => ({
        id: String(e.id),
        titulo: e.titulo,
        xp: e.xp,
        criadoEm: e.criadoEm.getTime(),
      })),
      secoesExploradas,
      modulosVistos,
    },
    xpGanho,
    subiuNivel: infoNivel.nivel > nivelAntes,
    novasConquistas,
  };
}
