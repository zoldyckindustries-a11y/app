import { redirect } from "next/navigation";
import PlataformaZapLens from "@/components/PlataformaZapLens";
import { montarAdicionaisPainel } from "@/lib/adicionais";
import { URL_VENDAS } from "@/lib/config";
import { bancoConfigurado, prisma } from "@/lib/db";
import { montarJornada7Dias, sincronizarGamificacao } from "@/lib/gamificacao";
import { APROVADO } from "@/lib/perfectpay";
import { montarRelatorio } from "@/lib/relatorio";
import { contaAtual } from "@/lib/sessao";
import { telefoneEhProvisorio } from "@/lib/conta";

export const dynamic = "force-dynamic";

function primeiroNome(nome: string): string {
  const parte = (nome ?? "").trim().split(/\s+/)[0] ?? "";
  if (!parte) return "";
  return parte.charAt(0).toUpperCase() + parte.slice(1).toLowerCase();
}

function formatarTelefone(digitos: string): string {
  const d = (digitos ?? "").replace(/\D/g, "");
  if (d.length === 11) return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
  if (d.length === 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return d;
}

function gerarProtocolo(telefone: string, criadoEm: number): string {
  const base = `${telefone}-${criadoEm}`;
  let hash = 0;
  for (let i = 0; i < base.length; i++) {
    hash = (hash * 31 + base.charCodeAt(i)) % 90000;
  }
  return `#ZL-${10000 + Math.abs(hash)}`;
}

const DATA = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "long",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "America/Sao_Paulo",
});

const DATA_CURTA = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "America/Sao_Paulo",
});

export default async function Relatorio({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const conta = await contaAtual();
  if (!conta) redirect("/entrar");
  await searchParams;

  // Vendas aprovadas, menos as que depois foram canceladas, estornadas ou
  // tiveram chargeback (mesmo code com status 6, 7 ou 9).
  const vendas =
    !conta.demo && bancoConfigurado()
      ? await prisma().venda.findMany({
          where: { telefone: conta.telefone, status: { in: [APROVADO, 6, 7, 9] } },
          select: { code: true, status: true, produtoCode: true },
        })
      : [];
  const estornadas = new Set(vendas.filter((v) => v.status !== APROVADO).map((v) => v.code));
  const codigosComprados = vendas
    .filter((v) => v.status === APROVADO && !estornadas.has(v.code))
    .map((v) => v.produtoCode ?? "")
    .filter(Boolean);

  const { liberacao, secoes, totais } = montarRelatorio(
    conta.criadoEm,
    {
      upsell1: conta.upsell1,
      upsell2: conta.upsell2,
      codigos: codigosComprados,
    },
    Date.now(),
    {
      nome: conta.nome,
      telefone: conta.alvoTelefone,
      cidade: conta.cidade,
      estado: conta.estado,
    }
  );

  const adicionais = montarAdicionaisPainel({
    upsell1: conta.upsell1,
    upsell2: conta.upsell2,
    codigos: codigosComprados,
    completo: liberacao.completo,
  });

  const modulosAtivos = adicionais.filter((a) => a.adquirido).length;
  const jornada = montarJornada7Dias(liberacao);
  const gamRes = await sincronizarGamificacao(conta, {
    liberacao,
    modulosAtivos,
  });

  const nome = primeiroNome(conta.nome);
  const alvoTelefoneFormatado = formatarTelefone(conta.alvoTelefone);
  const inicial = (nome || "?").charAt(0).toUpperCase();
  const protocolo = gerarProtocolo(
    conta.alvoTelefone || conta.telefone,
    conta.criadoEm
  );

  const vitalicio = adicionais.find((a) => a.codigo === "PPPBFORB");
  const checkoutAntecipacao =
    (process.env.CHECKOUT_ANTECIPACAO ?? "").trim() ||
    vitalicio?.checkoutUrl ||
    "";
  const precoAntecipacao =
    (process.env.PRECO_ANTECIPACAO ?? "").trim() || vitalicio?.preco || "";

  return (
    <PlataformaZapLens
      nome={nome}
      inicial={inicial}
      telefoneConta={telefoneEhProvisorio(conta.telefone) ? "" : conta.telefone}
      emailConta={conta.email}
      codigoAcesso={conta.codigo}
      alvoTelefoneFormatado={alvoTelefoneFormatado}
      protocolo={protocolo}
      dataCurta={DATA_CURTA.format(new Date(conta.criadoEm))}
      dataCompleta={DATA.format(new Date(conta.criadoEm))}
      quandoLibera={DATA.format(new Date(liberacao.liberaEm))}
      demo={conta.demo}
      liberacao={liberacao}
      jornada={jornada}
      secoes={secoes}
      totais={totais}
      adicionais={adicionais}
      fallbackUrl={URL_VENDAS}
      checkoutAntecipacao={checkoutAntecipacao}
      precoAntecipacao={precoAntecipacao}
      gamificacaoInicial={gamRes.estado}
      xpInicialGanho={gamRes.xpGanho}
      novasConquistasIniciais={gamRes.novasConquistas}
    />
  );
}
