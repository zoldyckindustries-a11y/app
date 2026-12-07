// Tipos, níveis, missões, conquistas e jornada de 7 dias (puro, sem Prisma/DB).
// Pode ser importado com segurança por Server Components e Client Components.

import { PRAZO_DIAS } from "./config";
import type { Liberacao } from "./liberacao";

export interface DefinicaoNivel {
  nivel: number;
  titulo: string;
  minXp: number;
}

export const NIVEIS: DefinicaoNivel[] = [
  { nivel: 1, titulo: "Iniciante", minXp: 0 },
  { nivel: 2, titulo: "Explorador", minXp: 250 },
  { nivel: 3, titulo: "Observador", minXp: 600 },
  { nivel: 4, titulo: "Investigador", minXp: 1000 },
  { nivel: 5, titulo: "Especialista", minXp: 1500 },
  { nivel: 6, titulo: "Avançado", minXp: 2200 },
  { nivel: 7, titulo: "Elite", minXp: 3000 },
];

export interface InfoNivel {
  nivel: number;
  titulo: string;
  xpTotal: number;
  xpNivelAtual: number;
  xpProximoNivel: number | null;
  proximoTitulo: string | null;
  progresso: number;
}

export function calcularNivel(xpTotal: number): InfoNivel {
  const xp = Math.max(0, Math.floor(xpTotal));
  let atual = NIVEIS[0];
  for (const n of NIVEIS) {
    if (xp >= n.minXp) atual = n;
  }
  const proximo = NIVEIS.find((n) => n.nivel === atual.nivel + 1) ?? null;

  if (!proximo) {
    return {
      nivel: atual.nivel,
      titulo: atual.titulo,
      xpTotal: xp,
      xpNivelAtual: atual.minXp,
      xpProximoNivel: null,
      proximoTitulo: null,
      progresso: 1,
    };
  }

  const faixa = Math.max(1, proximo.minXp - atual.minXp);
  const progresso = Math.min(1, Math.max(0, (xp - atual.minXp) / faixa));

  return {
    nivel: atual.nivel,
    titulo: atual.titulo,
    xpTotal: xp,
    xpNivelAtual: atual.minXp,
    xpProximoNivel: proximo.minXp,
    proximoTitulo: proximo.titulo,
    progresso,
  };
}

export interface DefinicaoMissao {
  id: string;
  titulo: string;
  descricao: string;
  recompensaXp: number;
  meta: number;
  categoria: "diaria" | "jornada" | "exploracao" | "loja" | "especial";
}

export const MISSOES: DefinicaoMissao[] = [
  {
    id: "primeiro_acesso",
    titulo: "Complete seu primeiro acesso",
    descricao: "Entre na plataforma ZapLens e inicie sua jornada.",
    recompensaXp: 100,
    meta: 1,
    categoria: "jornada",
  },
  {
    id: "explorar_relatorio",
    titulo: "Explore seu relatório",
    descricao: "Analise pelo menos 2 seções abertas do seu dossiê.",
    recompensaXp: 150,
    meta: 2,
    categoria: "exploracao",
  },
  {
    id: "conhecer_modulo",
    titulo: "Conheça um novo módulo",
    descricao: "Inspecione os detalhes de um módulo adicional na Loja.",
    recompensaXp: 100,
    meta: 1,
    categoria: "loja",
  },
  {
    id: "retorno_diario",
    titulo: "Retorno consecutivo",
    descricao: "Retorne em pelo menos 2 dias para acompanhar a extração.",
    recompensaXp: 200,
    meta: 2,
    categoria: "diaria",
  },
  {
    id: "jornada_7_dias",
    titulo: "Complete sua jornada de 7 dias",
    descricao: "Chegue ao 7º dia ou libere o dossiê completo.",
    recompensaXp: 350,
    meta: 7,
    categoria: "jornada",
  },
  {
    id: "colecionador_modulos",
    titulo: "Colecionador de recursos",
    descricao: "Tenha 2 ou mais módulos adicionais ativos na conta.",
    recompensaXp: 250,
    meta: 2,
    categoria: "especial",
  },
];

export interface MissaoEstado extends DefinicaoMissao {
  progresso: number;
  concluida: boolean;
  resgatada: boolean;
  status: "disponivel" | "em_andamento" | "concluida";
}

export interface DefinicaoConquista {
  id: string;
  titulo: string;
  descricao: string;
  raridade: "comum" | "rara" | "epica" | "lendaria";
  icone: "sparkles" | "compass" | "flame" | "calendar" | "layers" | "award" | "crown";
}

export const CONQUISTAS: DefinicaoConquista[] = [
  {
    id: "primeiro_acesso",
    titulo: "Primeiro Acesso",
    descricao: "Entrou na plataforma ZapLens pela primeira vez.",
    raridade: "comum",
    icone: "sparkles",
  },
  {
    id: "explorador",
    titulo: "Explorador",
    descricao: "Analisou 2 ou mais seções do relatório.",
    raridade: "comum",
    icone: "compass",
  },
  {
    id: "ritmo_constante",
    titulo: "Ritmo Constante",
    descricao: "Manteve uma sequência de 3 dias ativos.",
    raridade: "rara",
    icone: "flame",
  },
  {
    id: "sete_dias",
    titulo: "Sete Dias de Evolução",
    descricao: "Completou a jornada de 7 dias da extração.",
    raridade: "epica",
    icone: "calendar",
  },
  {
    id: "colecionador",
    titulo: "Colecionador de Recursos",
    descricao: "Desbloqueou pelo menos 1 módulo adicional.",
    raridade: "rara",
    icone: "layers",
  },
  {
    id: "especialista",
    titulo: "Especialista",
    descricao: "Alcançou o Nível 5 (Especialista).",
    raridade: "epica",
    icone: "award",
  },
  {
    id: "elite",
    titulo: "Agente Elite",
    descricao: "Alcançou o Nível máximo (Nível 7 — Elite).",
    raridade: "lendaria",
    icone: "crown",
  },
];

export interface ConquistaEstado extends DefinicaoConquista {
  desbloqueada: boolean;
  desbloqueadaEm: number | null;
}

export interface DiaJornada {
  dia: number;
  titulo: string;
  entrega: string;
  recompensaXp: number;
  status: "concluido" | "disponivel" | "bloqueado";
}

export const ETAPAS_7_DIAS = [
  {
    dia: 1,
    titulo: "Extração inicial & Resumo",
    entrega: "Resumo da extração, placar e primeiras conversas recuperadas.",
    recompensaXp: 100,
  },
  {
    dia: 2,
    titulo: "Indexação de conversas",
    entrega: "Verificação de integridade de mensagens e contatos frequentes.",
    recompensaXp: 80,
  },
  {
    dia: 3,
    titulo: "Mensagens apagadas",
    entrega: "Preparação da reconstrução de mensagens removidas do aparelho.",
    recompensaXp: 80,
  },
  {
    dia: 4,
    titulo: "Mídias privadas",
    entrega: "Descriptografia de fotos, vídeos e visualização única (1x).",
    recompensaXp: 100,
  },
  {
    dia: 5,
    titulo: "Áudios interceptados",
    entrega: "Processamento e transcrição automática de mensagens de voz.",
    recompensaXp: 100,
  },
  {
    dia: 6,
    titulo: "Localização & Contas",
    entrega: "Cruzamento de rotas, paradas fora da rotina e contas vinculadas.",
    recompensaXp: 120,
  },
  {
    dia: 7,
    titulo: "Dossiê Completo Liberado",
    entrega: "Todas as seções e o relatório comportamental desbloqueados.",
    recompensaXp: 200,
  },
];

export function montarJornada7Dias(liberacao: Liberacao, agora = Date.now()): {
  diaAtual: number;
  dias: DiaJornada[];
} {
  const diasPassados = liberacao.completo
    ? PRAZO_DIAS
    : Math.max(1, Math.min(PRAZO_DIAS, Math.floor((agora - liberacao.criadoEm) / 86_400_000) + 1));

  const dias: DiaJornada[] = ETAPAS_7_DIAS.map((etapa) => {
    const status: DiaJornada["status"] = liberacao.completo
      ? "concluido"
      : etapa.dia < diasPassados
        ? "concluido"
        : etapa.dia === diasPassados
          ? "disponivel"
          : "bloqueado";
    return { ...etapa, status };
  });

  return { diaAtual: diasPassados, dias };
}

export interface HistoricoXpItem {
  id: string;
  titulo: string;
  xp: number;
  criadoEm: number;
}

export interface EstadoGamificacao {
  nivel: InfoNivel;
  streakAtual: number;
  maiorStreak: number;
  diasAtivos: number;
  missoes: MissaoEstado[];
  conquistas: ConquistaEstado[];
  historicoXp: HistoricoXpItem[];
  secoesExploradas: string[];
  modulosVistos: string[];
}

export interface ResultadoAcaoGamificacao {
  estado: EstadoGamificacao;
  xpGanho: number;
  subiuNivel: boolean;
  novasConquistas: DefinicaoConquista[];
}
