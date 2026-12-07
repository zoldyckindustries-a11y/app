// Catálogo dos módulos adicionais (upsells) exibidos dentro do painel.
// Os códigos correspondem aos produtos cadastrados na PerfectPay.

export type CodigoAdicional =
  | "PPPBFORB"
  | "PPPBFORC"
  | "PPPBFORF"
  | "PPPBFORD"
  | "PPPBFORI";

export interface ProdutoAdicional {
  codigo: CodigoAdicional;
  titulo: string;
  subtitulo: string;
  destaque: string;
  beneficios: string[];
  icone: "vitalicio" | "gps" | "insta" | "backup" | "tinder";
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
    titulo: "Acesso Vitalício | Detetive I.A",
    subtitulo: "Liberação imediata + acesso permanente",
    destaque: "Mais escolhido",
    beneficios: [
      "Remove a espera de 7 dias e abre todas as seções na hora",
      "Acesso vitalício sem mensalidade ou renovação",
      "Atualizações contínuas de backup e novos registros",
    ],
    icone: "vitalicio",
    checkout: "https://checkout.perfectpay.com.br/pay/PPLQQR283",
    preco: "R$ 9,90",
    envCheckout: "CHECKOUT_VITALICIO",
    envPreco: "PRECO_VITALICIO",
  },
  {
    codigo: "PPPBFORC",
    titulo: "GPSFind — Localização em Tempo Real",
    subtitulo: "Rastreamento completo e histórico de rotas",
    destaque: "Tempo real",
    beneficios: [
      "Localização em tempo real com precisão por GPS e Wi-Fi",
      "Alertas de paradas fora da rotina e horários noturnos",
      "Histórico completo de trajetos dos últimos 30 dias",
    ],
    icone: "gps",
    checkout: "https://checkout.perfectpay.com.br/pay/PPLQQR284",
    preco: "R$ 14,90",
    envCheckout: "CHECKOUT_GPSFIND",
    envPreco: "PRECO_GPSFIND",
  },
  {
    codigo: "PPPBFORF",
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
    codigo: "PPPBFORD",
    titulo: "Recuperação Completa de Backup",
    subtitulo: "Arquivos ocultos, fotos e mídias 1x",
    destaque: "Arquivos ocultos",
    beneficios: [
      "Fotos e vídeos removidos da galeria do aparelho",
      "Mídias de visualização única (1x) restauradas",
      "Registro completo de chamadas de voz apagadas",
    ],
    icone: "backup",
    checkout: "https://checkout.perfectpay.com.br/pay/PPLQQR285",
    preco: "R$ 17,90",
    envCheckout: "CHECKOUT_BACKUP",
    envPreco: "PRECO_BACKUP",
  },
  {
    codigo: "PPPBFORI",
    titulo: "Tinder Search | Radar de Perfis Ocultos",
    subtitulo: "Varredura em apps de relacionamento",
    destaque: "Radar ativo",
    beneficios: [
      "Cruzamento de dados em Tinder, Bumble e Happn",
      "Último horário online, alterações de bio e fotos novas",
      "Raio aproximado de uso e região de atividade",
    ],
    icone: "tinder",
    checkout: "https://checkout.perfectpay.com.br/pay/PPLQQR28G",
    preco: "R$ 47,90",
    envCheckout: "CHECKOUT_TINDER",
    envPreco: "PRECO_TINDER",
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
      (item.codigo === "PPPBFORI" && comprados.upsell1 === true) ||
      (item.codigo === "PPPBFORD" && comprados.upsell2 === true) ||
      (item.codigo === "PPPBFORB" && comprados.completo === true && set.has("PPPBFORB"));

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
