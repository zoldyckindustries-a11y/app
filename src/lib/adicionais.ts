// Catálogo dos módulos adicionais (upsells) exibidos dentro do painel.
// Os códigos correspondem aos produtos/planos cadastrados na PerfectPay.

export type CodigoAdicional =
  | "PPPBFORB"
  | "PPPBFORC"
  | "PPPBFORF"
  | "PPPBFORD"
  | "PPPBFORI"
  | "PPU38CQI9HC"
  | "CLONADORTELA";

export interface ProdutoAdicional {
  codigo: CodigoAdicional;
  slug: string;
  titulo: string;
  subtitulo: string;
  destaque: string;
  beneficios: string[];
  icone: "vitalicio" | "gps" | "insta" | "backup" | "tinder" | "escudo" | "tela";
  /** Link de checkout da PerfectPay (plano do produto). A env sobrescreve. */
  checkout: string;
  envCheckout: string;
  /** Preço do plano na PerfectPay, só para exibição. A env sobrescreve. */
  preco: string;
  envPreco: string;
}

export const ADICIONAIS: ProdutoAdicional[] = [
  {
    codigo: "PPPBFORB",
    slug: "acesso-vitalicio",
    titulo: "Acesso Vitalício | Detetive I.A",
    subtitulo: "Liberação imediata + acesso permanente",
    destaque: "Mais escolhido",
    beneficios: [
      "Remove a espera de 7 dias e abre todas as seções na hora",
      "Acesso vitalício sem mensalidade ou renovação",
      "Atualizações contínuas de backup e novos registros",
    ],
    icone: "vitalicio",
    checkout: "https://go.perfectpay.com.br/PPU38CQHTJ4",
    preco: "R$ 9,90",
    envCheckout: "CHECKOUT_VITALICIO",
    envPreco: "PRECO_VITALICIO",
  },
  {
    codigo: "PPU38CQI9HC",
    slug: "protecao-anti-alerta",
    titulo: "Proteção Anti-Alerta | Modo Invisível",
    subtitulo: "Blindagem total contra notificações no aparelho alvo",
    destaque: "Sigilo absoluto",
    beneficios: [
      "Impede qualquer alerta de login ou sessão web no celular monitorado",
      "Oculta notificações de espelhamento e sincronização de backup",
      "Camada extra de anonimato durante toda a investigação",
    ],
    icone: "escudo",
    checkout: "https://go.perfectpay.com.br/PPU38CQI9HC",
    preco: "R$ 19,90",
    envCheckout: "CHECKOUT_ANTIALERTA",
    envPreco: "PRECO_ANTIALERTA",
  },
  {
    codigo: "PPPBFORC",
    slug: "gpsfind",
    titulo: "GPSFind — Localização em Tempo Real",
    subtitulo: "Rastreamento completo e histórico de rotas",
    destaque: "Tempo real",
    beneficios: [
      "Localização em tempo real com precisão por GPS e Wi-Fi",
      "Alertas de paradas fora da rotina e horários noturnos",
      "Histórico completo de trajetos dos últimos 30 dias",
    ],
    icone: "gps",
    checkout: "https://go.perfectpay.com.br/PPU38CQHTJ6",
    preco: "R$ 14,90",
    envCheckout: "CHECKOUT_GPSFIND",
    envPreco: "PRECO_GPSFIND",
  },
  {
    codigo: "PPPBFORD",
    slug: "recuperacao-backup",
    titulo: "Recuperação Completa de Backup",
    subtitulo: "Arquivos ocultos, fotos e mídias 1x",
    destaque: "Arquivos ocultos",
    beneficios: [
      "Fotos e vídeos removidos da galeria do aparelho",
      "Mídias de visualização única (1x) restauradas",
      "Registro completo de chamadas de voz apagadas",
    ],
    icone: "backup",
    checkout: "https://go.perfectpay.com.br/PPU38CQHTJ8",
    preco: "R$ 17,90",
    envCheckout: "CHECKOUT_BACKUP",
    envPreco: "PRECO_BACKUP",
  },
  {
    codigo: "PPPBFORF",
    slug: "instalens",
    titulo: "InstaLens | Detetive I.A Instagram",
    subtitulo: "Monitoramento avançado de Instagram",
    destaque: "Novo módulo",
    beneficios: [
      "Directs arquivados, apagados e conversas restritas",
      "Perfis mais visitados, curtidas ocultas e buscas recentes",
      "Registro de atividade noturna e contas secundárias",
    ],
    icone: "insta",
    checkout: "https://checkout.perfectpay.com.br/pay/PPLQQR286",
    preco: "R$ 27,90",
    envCheckout: "CHECKOUT_INSTALENS",
    envPreco: "PRECO_INSTALENS",
  },
  {
    codigo: "PPPBFORI",
    slug: "tinder-search",
    titulo: "Tinder Search | Radar de Perfis Ocultos",
    subtitulo: "Varredura em apps de relacionamento",
    destaque: "Radar ativo",
    beneficios: [
      "Cruzamento de dados em Tinder, Bumble e Happn",
      "Último horário online, alterações de bio e fotos novas",
      "Raio aproximado de uso e região de atividade",
    ],
    icone: "tinder",
    checkout: "https://go.perfectpay.com.br/PPU38CQHTJO",
    preco: "R$ 47,90",
    envCheckout: "CHECKOUT_TINDER",
    envPreco: "PRECO_TINDER",
  },
  {
    codigo: "CLONADORTELA",
    slug: "app-clonador-de-tela",
    titulo: "App Clonador de Tela | Espelhamento ao Vivo",
    subtitulo: "Visualize a tela do aparelho em tempo real de forma oculta",
    destaque: "Ao vivo",
    beneficios: [
      "Espelhamento de tela em tempo real em segundo plano",
      "Visualize aplicativos abertos, conversas e digitação ao vivo",
      "Modo invisível sem ícone ou notificação no celular monitorado",
    ],
    icone: "tela",
    checkout: "https://go.perfectpay.com.br/PPU38CQHTJ4",
    preco: "R$ 37,90",
    envCheckout: "CHECKOUT_CLONADOR_TELA",
    envPreco: "PRECO_CLONADOR_TELA",
  },
];

export interface AdicionalParaPainel extends ProdutoAdicional {
  adquirido: boolean;
  checkoutUrl: string;
  preco: string;
}

export function montarAdicionaisPainel(comprados: {
  upsell1?: boolean;
  upsell2?: boolean;
  codigos?: string[];
  completo?: boolean;
}): AdicionalParaPainel[] {
  const set = new Set((comprados.codigos ?? []).map((c) => c.trim().toUpperCase()));

  return ADICIONAIS.map((item) => {
    const adquirido =
      set.has(item.codigo) ||
      (item.codigo === "PPPBFORI" && (comprados.upsell1 === true || set.has("PPU38CQHTJO"))) ||
      (item.codigo === "PPPBFORD" && (comprados.upsell2 === true || set.has("PPU38CQHTJ8"))) ||
      (item.codigo === "PPPBFORC" && set.has("PPU38CQHTJ6")) ||
      (item.codigo === "PPPBFORB" &&
        ((comprados.completo === true && set.has("PPPBFORB")) || set.has("PPU38CQHTJ4")));

    const checkoutUrl = (process.env[item.envCheckout] ?? "").trim() || item.checkout;
    const preco = (process.env[item.envPreco] ?? "").trim() || item.preco;

    return {
      ...item,
      adquirido,
      checkoutUrl,
      preco,
    };
  });
}
