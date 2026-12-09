"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import type { AdicionalParaPainel } from "@/lib/adicionais";
import {
  Button,
  Card,
  Tag,
  UnlockCard,
  type IconName,
} from "@/components/zl/ZapLensDS";

const ICONE_FERRAMENTA: Record<AdicionalParaPainel["icone"], IconName> = {
  vitalicio: "patente",
  gps: "foco",
  insta: "lupa",
  backup: "relatorio",
  tinder: "alerta",
  escudo: "cadeado",
  tela: "produtos",
};

type FiltroLoja = "todos" | "meus" | "upgrades";

export default function CentralProdutos({
  itens,
  completo,
  onInspecionarModulo,
  onAbrirRelatorio,
}: {
  itens: AdicionalParaPainel[];
  fallbackUrl?: string;
  telefone?: string;
  email?: string;
  completo: boolean;
  codigoModalInicial?: string | null;
  onLimparModalInicial?: () => void;
  onInspecionarModulo: (codigo: string) => void;
  onAbrirRelatorio: () => void;
}) {
  const router = useRouter();
  const [filtro, setFiltro] = useState<FiltroLoja>("todos");

  const vitalicio = itens.find((i) => i.codigo === "PPPBFORB");
  const adquiridosCount = itens.filter((i) => i.adquirido).length + 1;
  const listaFiltrada = itens.filter((i) => {
    if (filtro === "meus") return i.adquirido;
    if (filtro === "upgrades") return !i.adquirido;
    return true;
  });

  function abrirFerramenta(item: AdicionalParaPainel) {
    onInspecionarModulo(item.codigo);
    router.push(`/ferramentas/${item.slug}`);
  }

  return (
    <div className="zl-stack">
      {/* Cabeçalho Loja */}
      <Card
        tone="hero"
        brackets
        eyebrow={`ARSENAL · ${adquiridosCount}/${itens.length + 1} ATIVOS`}
        title="Central de módulos."
        titleAs="h1"
        subtitle="Libere módulos avançados e acelere o desbloqueio completo do seu dossiê."
        aside={
          vitalicio && !vitalicio.adquirido ? (
            <Tag tone="signal" icon="xp">
              Oferta ativa
            </Tag>
          ) : (
            <Tag tone="trace" dot>
              Vitalício ativo
            </Tag>
          )
        }
      >
        {vitalicio && !vitalicio.adquirido ? (
          <div className="zl-row-between" style={{ flexWrap: "wrap", gap: "var(--space-3)" }}>
            <div className="small zl-muted">
              Acesso Vitalício libera os 7 dias imediatamente por{" "}
              <span className="data" style={{ color: "var(--signal-ink)" }}>
                {vitalicio.preco}
              </span>
              .
            </div>
            <Button
              variant="primary"
              size="md"
              iconRight="seta"
              onClick={() => abrirFerramenta(vitalicio)}
            >
              Liberar acesso
            </Button>
          </div>
        ) : null}
      </Card>

      {/* Filtros */}
      <div className="zl-chips" role="tablist" aria-label="Filtrar produtos">
        {(
          [
            { id: "todos", rotulo: "Todos" },
            { id: "meus", rotulo: "Meus produtos" },
            { id: "upgrades", rotulo: "Upgrades" },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            role="tab"
            aria-selected={filtro === tab.id}
            onClick={() => setFiltro(tab.id)}
            className="zl-chip"
            data-active={filtro === tab.id}
          >
            {tab.rotulo}
          </button>
        ))}
      </div>

      {/* Lista de módulos */}
      <div className="zl-stack" style={{ gap: "var(--space-3)" }}>
        {filtro !== "upgrades" ? (
          <UnlockCard
            layout="stack"
            icon="relatorio"
            title="ZapLens · Detetive I.A"
            subtitle={
              completo
                ? "Dossiê completo ativo na sua conta"
                : "Relatório principal ativo · liberação progressiva"
            }
            tag="Ativo"
            cta="Abrir relatório"
            onAction={onAbrirRelatorio}
          />
        ) : null}

        {listaFiltrada.map((item) => (
          <UnlockCard
            key={item.slug}
            layout="stack"
            icon={ICONE_FERRAMENTA[item.icone]}
            title={item.titulo.split("|")[0].trim()}
            subtitle={item.subtitulo}
            price={item.adquirido ? undefined : item.preco || undefined}
            tag={item.adquirido ? "Ativo" : item.destaque}
            cta={item.adquirido ? "Abrir" : "Acessar"}
            highlight={!item.adquirido && item.codigo === "PPPBFORB"}
            onAction={() => abrirFerramenta(item)}
          />
        ))}
      </div>
    </div>
  );
}
