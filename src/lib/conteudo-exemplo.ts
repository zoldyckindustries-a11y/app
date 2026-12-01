// ─────────────────────────────────────────────────────────────────────────
// CONTEÚDO DO RELATÓRIO
// ─────────────────────────────────────────────────────────────────────────
//
// Gera os blocos do dossiê adaptando DDD, dígitos finais do alvo e região
// aproximada a partir dos dados reais da conta consultada.

export type LadoMensagem = "alvo" | "contato";

export interface MensagemChat {
  de: LadoMensagem;
  texto: string;
  hora: string;
  /** Apagada pelo alvo e recuperada: ganha a tarja de recuperação. */
  recuperada?: boolean;
  /** Divisor de data exibido acima da mensagem (ex.: "ONTEM", "HOJE"). */
  divisor?: string;
  /** Etiqueta discreta de mensagem encaminhada. */
  encaminhada?: boolean;
}

export interface DadosConversa {
  contato: string;
  quando: string;
  status?: string;
  mensagens: MensagemChat[];
  nota?: string;
}

export type Bloco =
  /** Cartões de número. `destaque` pinta o valor de verde. */
  | {
      tipo: "metricas";
      itens: { rotulo: string; valor: string; nota?: string; destaque?: boolean }[];
    }
  /** Parágrafos corridos. */
  | { tipo: "texto"; paragrafos: string[] }
  /** Itens simples com título, detalhe e marca opcional. */
  | { tipo: "lista"; itens: { titulo: string; detalhe: string; marca?: string }[] }
  /** Print de conversa única. */
  | ({ tipo: "conversa" } & DadosConversa)
  /** Print com abas para alternar entre múltiplas conversas recuperadas. */
  | {
      tipo: "conversas_abas";
      abas: { rotulo: string; conversa: DadosConversa }[];
    }
  /** Mídia encontrada. Cada item mostra tipo, hora, origem e metadados no toque. */
  | {
      tipo: "galeria";
      itens: {
        rotulo: string;
        hora: string;
        formato: "foto" | "video" | "audio" | "unica";
        origem?: string;
        arquivo?: string;
        tamanho?: string;
        resolucao?: string;
        dispositivo?: string;
      }[];
      nota?: string;
    }
  /** Linha do tempo de localização. */
  | {
      tipo: "locais";
      itens: {
        local: string;
        detalhe: string;
        quando: string;
        coordenadas?: string;
        precisao?: string;
        /** Fora da rotina: destaca em âmbar. */
        foraDaRotina?: boolean;
      }[];
    }
  /** Mensagens de voz, com duração e transcrição. */
  | {
      tipo: "audios";
      itens: {
        de: LadoMensagem;
        duracao: string;
        hora: string;
        transcricao?: string;
      }[];
      nota?: string;
    }
  /** Contas e perfis ligados ao mesmo número ou aparelho. */
  | {
      tipo: "perfis";
      itens: {
        plataforma: string;
        identificador: string;
        detalhe: string;
        ativo?: boolean;
      }[];
    }
  /** Leitura comportamental: barra de 0 a 100 com uma nota. */
  | { tipo: "analise"; itens: { rotulo: string; valor: number; nota: string }[] }
  /** Caixa de aviso. `tom` muda a cor da borda. */
  | { tipo: "aviso"; titulo: string; texto: string; tom?: "alerta" | "neutro" };

export interface ConteudoSecao {
  blocos: Bloco[];
}

export interface AlvoContexto {
  nome?: string;
  telefone?: string;
  cidade?: string;
  estado?: string;
}

/** Os números do acervo, mostrados no placar do topo. */
export const ACERVO = {
  mensagens: 212,
  /** Apagadas no aparelho e restauradas do backup. */
  recuperadas: 17,
  midias: 23,
  audios: 11,
};

interface RegiaoDdd {
  cidade: string;
  estado: string;
  lat: string;
  lng: string;
}

const REGIAO_POR_DDD: Record<string, RegiaoDdd> = {
  "11": { cidade: "São Paulo", estado: "SP", lat: "-23.55", lng: "-46.63" },
  "12": { cidade: "São José dos Campos", estado: "SP", lat: "-23.18", lng: "-45.88" },
  "13": { cidade: "Santos", estado: "SP", lat: "-23.96", lng: "-46.33" },
  "19": { cidade: "Campinas", estado: "SP", lat: "-22.90", lng: "-47.06" },
  "21": { cidade: "Rio de Janeiro", estado: "RJ", lat: "-22.90", lng: "-43.17" },
  "27": { cidade: "Vitória", estado: "ES", lat: "-20.31", lng: "-40.31" },
  "31": { cidade: "Belo Horizonte", estado: "MG", lat: "-19.91", lng: "-43.93" },
  "41": { cidade: "Curitiba", estado: "PR", lat: "-25.42", lng: "-49.27" },
  "43": { cidade: "Londrina", estado: "PR", lat: "-23.31", lng: "-51.16" },
  "47": { cidade: "Joinville", estado: "SC", lat: "-26.30", lng: "-48.84" },
  "48": { cidade: "Florianópolis", estado: "SC", lat: "-27.59", lng: "-48.54" },
  "51": { cidade: "Porto Alegre", estado: "RS", lat: "-30.03", lng: "-51.21" },
  "61": { cidade: "Brasília", estado: "DF", lat: "-15.79", lng: "-47.88" },
  "62": { cidade: "Goiânia", estado: "GO", lat: "-16.68", lng: "-49.26" },
  "71": { cidade: "Salvador", estado: "BA", lat: "-12.97", lng: "-38.50" },
  "81": { cidade: "Recife", estado: "PE", lat: "-8.04", lng: "-34.87" },
  "85": { cidade: "Fortaleza", estado: "CE", lat: "-3.73", lng: "-38.52" },
  "91": { cidade: "Belém", estado: "PA", lat: "-1.45", lng: "-48.49" },
  "92": { cidade: "Manaus", estado: "AM", lat: "-3.11", lng: "-60.02" },
};

function extrairContextoAlvo(alvo?: AlvoContexto) {
  const digitos = (alvo?.telefone ?? "").replace(/\D/g, "");
  const ddd = digitos.length >= 10 ? digitos.slice(0, 2) : "43";
  const ultimos4 = digitos.length >= 4 ? digitos.slice(-4) : "2579";

  const regiaoDdd = REGIAO_POR_DDD[ddd];
  const cidade = (alvo?.cidade ?? "").trim() || regiaoDdd?.cidade || "Região central";
  const estado = (alvo?.estado ?? "").trim() || regiaoDdd?.estado || "";
  const localPrincipal = estado ? `${cidade}, ${estado}` : cidade;
  const latBase = regiaoDdd?.lat ?? "-23.54";
  const lngBase = regiaoDdd?.lng ?? "-46.63";

  const primeiroNome = (alvo?.nome ?? "").trim().split(/\s+/)[0] || "";
  const handleBase = primeiroNome
    ? primeiroNome
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^a-z0-9]/g, "")
        .slice(0, 10)
    : "perfil";

  return {
    ddd,
    ultimos4,
    localPrincipal,
    latBase,
    lngBase,
    handleBase: handleBase || "perfil",
    contato1: `(${ddd}) 9 ••••-4182`,
    contato2: `(${ddd}) 9 ••••-7730`,
    alvoMascarado: `(${ddd}) 9 ••••-${ultimos4}`,
  };
}

export function gerarConteudoRelatorio(alvo?: AlvoContexto): Record<string, ConteudoSecao> {
  const ctx = extrairContextoAlvo(alvo);

  return {
    /* ─────────────────────────── prévia ──────────────────────────────── */

    resumo: {
      blocos: [
        {
          tipo: "metricas",
          itens: [
            { rotulo: "Período analisado", valor: "30 dias", nota: "backup incremental" },
            { rotulo: "Conversas localizadas", valor: "14", destaque: true },
            { rotulo: "Itens recuperados", valor: "212", nota: "de 215 blocos lidos" },
            { rotulo: "Integridade", valor: "98,6%", destaque: true, nota: "3 blocos corrompidos" },
          ],
        },
        {
          tipo: "texto",
          paragrafos: [
            "A extração do backup terminou e os dados já estão indexados. As conversas e o resumo abrem imediatamente; o restante do dossiê é liberado em etapas, conforme a validação de integridade de cada módulo é concluída.",
          ],
        },
        {
          tipo: "lista",
          itens: [
            {
              titulo: "Aparelho sincronizado",
              detalhe: "Sessão WhatsApp Web / Android · último espelhamento sem falhas.",
              marca: "ativo",
            },
            {
              titulo: "Verificação criptográfica",
              detalhe: "212 de 215 registros legíveis · 3 pacotes de mídia antiga ignorados.",
              marca: "98,6%",
            },
          ],
        },
      ],
    },

    conversas: {
      blocos: [
        {
          tipo: "conversas_abas",
          abas: [
            {
              rotulo: ctx.contato1,
              conversa: {
                contato: `Contato não salvo · ${ctx.contato1}`,
                quando: "Ontem · 23:52",
                status: "visto por último hoje às 01:24",
                mensagens: [
                  { de: "contato", texto: "chegou bem?", hora: "23:14", divisor: "ONTEM" },
                  { de: "alvo", texto: "cheguei agora, tudo tranquilo aqui", hora: "23:16" },
                  { de: "contato", texto: "amanhã no mesmo horário?", hora: "23:21" },
                  {
                    de: "alvo",
                    texto: "melhor depois das 19, antes não dá",
                    hora: "23:46",
                    recuperada: true,
                  },
                  { de: "alvo", texto: "foi ótimo te ver hoje", hora: "23:52" },
                  {
                    de: "contato",
                    texto: "apaga as de ontem antes de dormir",
                    hora: "00:08",
                    divisor: "HOJE",
                    recuperada: true,
                  },
                ],
                nota: "Conversa com contato fora da agenda. Duas mensagens foram apagadas pelo alvo e restauradas do backup.",
              },
            },
            {
              rotulo: ctx.contato2,
              conversa: {
                contato: `Arquivada · ${ctx.contato2}`,
                quando: "Sex · 21:40",
                status: "conversa arquivada e silenciada",
                mensagens: [
                  {
                    de: "contato",
                    texto: "mandei o endereço novo lá no outro número",
                    hora: "21:18",
                    divisor: "SEXTA-FEIRA",
                    encaminhada: true,
                  },
                  { de: "alvo", texto: "vi sim, já deixei salvo aqui", hora: "21:25" },
                  {
                    de: "alvo",
                    texto: "não manda nada antes das 22h",
                    hora: "21:40",
                    recuperada: true,
                  },
                ],
                nota: "Conversa arquivada manualmente com notificações silenciadas.",
              },
            },
            {
              rotulo: "Equipe — Plantão",
              conversa: {
                contato: "Grupo “Equipe — Plantão”",
                quando: "Qui · 18:15",
                status: "14 participantes",
                mensagens: [
                  {
                    de: "contato",
                    texto: "pessoal, escala de sexta fechada às 19h",
                    hora: "18:04",
                    divisor: "QUINTA-FEIRA",
                  },
                  { de: "alvo", texto: "ok, devo ficar até mais tarde resolvendo umas coisas", hora: "18:15" },
                ],
                nota: "Grupo de rotina sem mensagens apagadas no período.",
              },
            },
          ],
        },
        {
          tipo: "lista",
          itens: [
            {
              titulo: ctx.contato1,
              detalhe: "38 mensagens · atividade concentrada entre 22h e 02h.",
              marca: "mais ativo",
            },
            {
              titulo: "Grupo “Equipe — Plantão”",
              detalhe: "61 mensagens · nenhuma anomalia de horário.",
              marca: "rotina",
            },
            {
              titulo: ctx.contato2,
              detalhe: "12 mensagens · conversa arquivada manualmente.",
              marca: "arquivada",
            },
          ],
        },
      ],
    },

    /* ───────────────── liberadas quando o prazo vence ─────────────────── */

    apagadas: {
      blocos: [
        {
          tipo: "aviso",
          titulo: "17 mensagens foram apagadas e restauradas",
          texto:
            "Apagar no aparelho não remove o registro do backup. O que está abaixo foi reconstruído a partir dele, com o horário original de envio.",
        },
        {
          tipo: "conversa",
          contato: `Contato não salvo · ${ctx.contato1}`,
          quando: "Últimos 7 dias",
          status: "visto por último hoje às 01:24",
          mensagens: [
            {
              de: "alvo",
              texto: "apaga essa conversa depois, por favor",
              hora: "01:12",
              divisor: "MADRUGADA",
              recuperada: true,
            },
            { de: "contato", texto: "já apaguei a minha", hora: "01:14" },
            {
              de: "alvo",
              texto: "se perguntarem eu tava no plantão",
              hora: "01:19",
              recuperada: true,
            },
            {
              de: "contato",
              texto: "combinado. mesma hora sexta",
              hora: "01:21",
              recuperada: true,
            },
          ],
          nota: "Três das quatro mensagens haviam sido apagadas dos dois lados.",
        },
        {
          tipo: "metricas",
          itens: [
            { rotulo: "Apagadas e recuperadas", valor: "17", destaque: true },
            { rotulo: "Apagadas nos dois lados", valor: "9" },
            { rotulo: "Janela mais frequente", valor: "00h–03h" },
            { rotulo: "Contatos envolvidos", valor: "2" },
          ],
        },
      ],
    },

    midia: {
      blocos: [
        {
          tipo: "galeria",
          itens: [
            {
              rotulo: "Foto enviada",
              hora: "Ontem, 23h40",
              formato: "unica",
              origem: ctx.contato1,
              arquivo: "IMG_20261129_234012.jpg",
              tamanho: "1,8 MB",
              resolucao: "1080 × 1920",
              dispositivo: "Câmera frontal · cache 1x",
            },
            {
              rotulo: "Foto recebida",
              hora: "Ontem, 23h44",
              formato: "foto",
              origem: ctx.contato1,
              arquivo: "WA_IMG_88412.jpg",
              tamanho: "1,2 MB",
              resolucao: "1200 × 1600",
              dispositivo: "Download automático desativado",
            },
            {
              rotulo: "Vídeo enviado",
              hora: "Sáb, 01h07",
              formato: "video",
              origem: ctx.contato1,
              arquivo: "VID_20261128_010744.mp4",
              tamanho: "6,4 MB",
              resolucao: "720 × 1280 · 0:18",
              dispositivo: "Backup criptografado",
            },
            {
              rotulo: "Foto enviada",
              hora: "Sáb, 01h11",
              formato: "unica",
              origem: ctx.contato1,
              arquivo: "IMG_20261128_011103.jpg",
              tamanho: "2,1 MB",
              resolucao: "1080 × 1920",
              dispositivo: "Câmera traseira · cache 1x",
            },
            {
              rotulo: "Foto recebida",
              hora: "Qui, 22h58",
              formato: "foto",
              origem: ctx.contato2,
              arquivo: "WA_IMG_87904.jpg",
              tamanho: "940 KB",
              resolucao: "960 × 1280",
              dispositivo: "Pasta oculta de mídia",
            },
            {
              rotulo: "Vídeo recebido",
              hora: "Qua, 00h19",
              formato: "video",
              origem: ctx.contato1,
              arquivo: "VID_20261126_001931.mp4",
              tamanho: "4,9 MB",
              resolucao: "720 × 1280 · 0:12",
              dispositivo: "Backup criptografado",
            },
          ],
          nota: "Toque em qualquer item para inspecionar os metadados do arquivo restaurado. Itens 1x desapareceram do aparelho após abertos.",
        },
        {
          tipo: "metricas",
          itens: [
            { rotulo: "Mídias fora da galeria", valor: "23", destaque: true },
            { rotulo: "Visualização única", valor: "8" },
            { rotulo: "Enviadas pelo alvo", valor: "14" },
            { rotulo: "Período", valor: "30 dias" },
          ],
        },
      ],
    },

    audios: {
      blocos: [
        {
          tipo: "audios",
          itens: [
            {
              de: "contato",
              duracao: "0:47",
              hora: "01:12",
              transcricao: "“não consigo falar agora, te mando áudio quando ela dormir”",
            },
            {
              de: "alvo",
              duracao: "1:23",
              hora: "02:38",
              transcricao: "“pode falar, tô sozinho. amanhã eu dou um jeito de sair mais cedo”",
            },
            {
              de: "contato",
              duracao: "0:19",
              hora: "03:04",
              transcricao: "“então tá, mesma hora. apaga esse aqui depois”",
            },
          ],
          nota: "Três áudios enviados entre 01h e 03h, dois deles apagados em seguida e recuperados do backup.",
        },
        {
          tipo: "metricas",
          itens: [
            { rotulo: "Áudios interceptados", valor: "11", destaque: true },
            { rotulo: "Transcritos", valor: "11" },
            { rotulo: "Enviados de madrugada", valor: "7" },
            { rotulo: "Apagados depois", valor: "5" },
          ],
        },
      ],
    },

    localizacao: {
      blocos: [
        {
          tipo: "locais",
          itens: [
            {
              local: ctx.localPrincipal,
              detalhe: "a 4,2 km do endereço habitual · parada de 1h42",
              quando: "Ontem, 23h47",
              coordenadas: `${ctx.latBase}••, ${ctx.lngBase}••`,
              precisao: "±14m",
              foraDaRotina: true,
            },
            {
              local: "Av. Brasil, 1.2••",
              detalhe: "parada de 2h18 fora do expediente",
              quando: "Sáb, 00h51",
              coordenadas: `${ctx.latBase}••, ${ctx.lngBase}••`,
              precisao: "±22m",
              foraDaRotina: true,
            },
            {
              local: "Endereço residencial",
              detalhe: "permanência noturna habitual",
              quando: "Sex, 22h10",
              precisao: "±18m",
            },
            {
              local: "Local de trabalho",
              detalhe: "dentro do horário declarado",
              quando: "Sex, 08h02",
              precisao: "±12m",
            },
          ],
        },
        {
          tipo: "texto",
          paragrafos: [
            "A rota foi reconstruída a partir dos registros de localização anexados às mensagens e metadados de antena/Wi-Fi. Paradas marcadas em âmbar estão fora do padrão das últimas quatro semanas.",
          ],
        },
      ],
    },

    contas: {
      blocos: [
        {
          tipo: "perfis",
          itens: [
            {
              plataforma: "WhatsApp",
              identificador: ctx.alvoMascarado,
              detalhe: "conta principal · foto alterada há 6 dias",
              ativo: true,
            },
            {
              plataforma: "WhatsApp Business",
              identificador: ctx.alvoMascarado,
              detalhe: "segunda conta no mesmo aparelho",
              ativo: true,
            },
            {
              plataforma: "Instagram",
              identificador: `@${ctx.handleBase}_••••`,
              detalhe: "vinculado ao mesmo número · 2 contas",
              ativo: true,
            },
            {
              plataforma: "Telegram",
              identificador: `+55 ${ctx.ddd} 9 ••••-${ctx.ultimos4}`,
              detalhe: "último acesso há 2 dias",
            },
          ],
        },
        {
          tipo: "aviso",
          titulo: "Duas contas no mesmo aparelho",
          texto:
            "A segunda conta do WhatsApp concentra as conversas em horário noturno. É o padrão de quem separa o que não quer que apareça na conta principal.",
          tom: "alerta",
        },
      ],
    },

    /* ──────────────── upsell 1 — apps de relacionamento ──────────────── */

    relacionamento: {
      blocos: [
        {
          tipo: "metricas",
          itens: [
            { rotulo: "Perfis compatíveis", valor: "12", destaque: true },
            { rotulo: "Apps identificados", valor: "3" },
            { rotulo: "Última atividade", valor: "Ontem" },
            { rotulo: "Raio de uso", valor: "6 km" },
          ],
        },
        {
          tipo: "perfis",
          itens: [
            {
              plataforma: "Tinder",
              identificador: `Perfil ativo · ${ctx.localPrincipal}`,
              detalhe: "Última atividade ontem, 23h18 · a 4 km do endereço habitual",
              ativo: true,
            },
            {
              plataforma: "Bumble",
              identificador: "Perfil ativo · foto recente",
              detalhe: "Bio alterada há 9 dias · 2 fotos novas no período",
              ativo: true,
            },
            {
              plataforma: "Happn",
              identificador: "Perfil inativo",
              detalhe: "Sem atividade registrada nos últimos 30 dias",
            },
          ],
        },
        {
          tipo: "locais",
          itens: [
            {
              local: `Região central (${ctx.localPrincipal})`,
              detalhe: "onde o perfil apareceu ativo para outros usuários",
              quando: "Últimos 7 dias",
              coordenadas: `${ctx.latBase}••, ${ctx.lngBase}••`,
              precisao: "±500m",
              foraDaRotina: true,
            },
            {
              local: "Raio aproximado de 6 km",
              detalhe: "cobre o endereço habitual e o trajeto do trabalho",
              quando: "Período analisado",
            },
          ],
        },
      ],
    },

    /* ───────────────────────── upsell 2 ──────────────────────────────── */

    extra: {
      blocos: [
        {
          tipo: "metricas",
          itens: [
            { rotulo: "Chamadas de voz", valor: "19", destaque: true },
            { rotulo: "Em horário noturno", valor: "11" },
            { rotulo: "Duração média", valor: "8m 40s" },
            { rotulo: "Apagadas do registro", valor: "6" },
          ],
        },
        {
          tipo: "lista",
          itens: [
            {
              titulo: `${ctx.contato1} · Chamada de voz`,
              detalhe: "Duração de 14m 22s · iniciada às 00h41 e removida do histórico local.",
              marca: "madrugada",
            },
            {
              titulo: `${ctx.contato1} · Chamada perdida`,
              detalhe: "Tentativa às 23h09 seguida de mensagem de texto.",
              marca: "ontem",
            },
            {
              titulo: `${ctx.contato2} · Chamada de voz`,
              detalhe: "Duração de 05m 12s · realizada durante o horário de almoço.",
              marca: "rotina",
            },
          ],
        },
      ],
    },

    /* ────────────────────── InstaLens (PPPBFORF) ────────────────────── */

    instalens: {
      blocos: [
        {
          tipo: "metricas",
          itens: [
            { rotulo: "Contas vinculadas", valor: "2", destaque: true },
            { rotulo: "Directs ocultos", valor: "9" },
            { rotulo: "Perfis mais visitados", valor: "4" },
            { rotulo: "Pico de atividade", valor: "23h–02h" },
          ],
        },
        {
          tipo: "perfis",
          itens: [
            {
              plataforma: "Instagram (Principal)",
              identificador: `@${ctx.handleBase}_••••`,
              detalhe: "Última atividade ontem às 01:18 · 3 perfis silenciados no Direct",
              ativo: true,
            },
            {
              plataforma: "Instagram (Conta secundária)",
              identificador: `@${ctx.handleBase}.priv••••`,
              detalhe: "Criada com o mesmo aparelho · sem foto pública",
              ativo: true,
            },
          ],
        },
        {
          tipo: "lista",
          itens: [
            {
              titulo: "Directs com modo temporário",
              detalhe: "4 conversas recentes usando mensagens temporárias entre 23h e 01h.",
              marca: "alerta",
            },
            {
              titulo: "Visualizações de Stories",
              detalhe: "Mesmo perfil visitado 11 vezes nos últimos 7 dias sem seguir de volta.",
              marca: "recorrente",
            },
          ],
        },
      ],
    },

    ia: {
      blocos: [
        {
          tipo: "analise",
          itens: [
            {
              rotulo: "Atividade fora do horário",
              valor: 78,
              nota: "78% das mensagens do contato principal ocorreram entre 22h e 03h.",
            },
            {
              rotulo: "Mensagens apagadas na conversa",
              valor: 63,
              nota: "17 de 27 mensagens da conversa principal foram removidas do aparelho.",
            },
            {
              rotulo: "Deslocamentos fora da rotina",
              valor: 40,
              nota: "2 de 5 paradas noturnas registradas estão fora do padrão habitual.",
            },
            {
              rotulo: "Consistência com a rotina declarada",
              valor: 22,
              nota: "Quanto menor, maior a divergência entre o relato e os registros.",
            },
          ],
        },
        {
          tipo: "texto",
          paragrafos: [
            "A leitura cruza horário, frequência e o que foi apagado. Ela aponta padrão, não intenção: o que o relatório mostra é que a atividade com um contato específico se concentra na madrugada e some do aparelho logo depois.",
            "O conjunto dos dados está acima, item por item, com data e hora de cada registro. A conclusão é sua.",
          ],
        },
      ],
    },
  };
}

export const CONTEUDO_EXEMPLO: Record<string, ConteudoSecao> = gerarConteudoRelatorio();
