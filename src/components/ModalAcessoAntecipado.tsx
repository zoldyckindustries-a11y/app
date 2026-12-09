"use client";

import { useEffect } from "react";
import { Brackets, Button, Icon, Tag } from "@/components/zl/ZapLensDS";

function montarUrl(
  baseUrl: string,
  fallbackUrl: string,
  telefone: string,
  email: string
): string {
  const destino = baseUrl || fallbackUrl;
  try {
    const u = new URL(destino);
    if (telefone && !u.searchParams.has("phone")) u.searchParams.set("phone", telefone);
    if (email && !u.searchParams.has("email")) u.searchParams.set("email", email);
    return u.toString();
  } catch {
    return destino;
  }
}

export default function ModalAcessoAntecipado({
  aberto,
  onFechar,
  checkoutUrl,
  fallbackUrl,
  preco,
  telefone,
  email,
  diasRestantes,
}: {
  aberto: boolean;
  onFechar: () => void;
  checkoutUrl: string;
  fallbackUrl: string;
  preco: string;
  telefone: string;
  email: string;
  diasRestantes: number;
}) {
  useEffect(() => {
    if (!aberto) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") onFechar();
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [aberto, onFechar]);

  if (!aberto) return null;

  const href = montarUrl(checkoutUrl, fallbackUrl, telefone, email);

  return (
    <div
      className="zl-modal-scrim"
      onClick={onFechar}
      role="dialog"
      aria-modal="true"
      aria-label="Acesso antecipado"
    >
      <div
        className="zl-modal-sheet"
        style={{ position: "relative", padding: "var(--space-5)" }}
        onClick={(e) => e.stopPropagation()}
      >
        <Brackets color="var(--signal-ink)" size={12} />

        <div className="zl-stack" style={{ gap: "var(--space-4)" }}>
          <div className="zl-row-between">
            <Tag tone="signal" icon="xp">
              Acesso antecipado
            </Tag>
            <Button variant="ghost" size="sm" onClick={onFechar}>
              Fechar
            </Button>
          </div>

          <div>
            <h2 className="display-lg zl-cond" style={{ margin: 0 }}>
              Antecipe {diasRestantes > 0 ? `${diasRestantes} dias` : "7 dias"} de espera.
            </h2>
            <p className="small zl-muted" style={{ margin: "8px 0 0" }}>
              Os arquivos do caso já foram processados. Pague a taxa de antecipação
              para remover a trava progressiva e abrir o dossiê completo agora.
            </p>
          </div>

          {/* Bônus Acesso Vitalício */}
          <div
            style={{
              padding: "12px 14px",
              borderRadius: "var(--radius-sm)",
              background: "var(--signal-soft)",
              border: "1px solid var(--signal-ink)",
              display: "flex",
              gap: 12,
              alignItems: "flex-start",
            }}
          >
            <Icon name="patente" size={18} color="var(--signal-ink)" />
            <div>
              <div className="eyebrow" style={{ color: "var(--signal-ink)" }}>
                BÔNUS INCLUSO · ACESSO VITALÍCIO
              </div>
              <p className="small zl-muted" style={{ margin: "4px 0 0" }}>
                Antecipando hoje, você recebe acesso permanente sem mensalidade ou
                renovação.
              </p>
            </div>
          </div>

          <ul
            className="zl-stack"
            style={{
              listStyle: "none",
              padding: 0,
              margin: 0,
              gap: "var(--space-2)",
            }}
          >
            {[
              "Libera mensagens apagadas, mídias 1x, áudios e localização na hora",
              "Remove imediatamente a espera progressiva de 7 dias",
              "Acesso vitalício garantido com todas as atualizações futuras",
            ].map((item) => (
              <li key={item} className="zl-row small" style={{ alignItems: "flex-start" }}>
                <Icon name="check" size={14} color="var(--trace)" />
                <span>{item}</span>
              </li>
            ))}
          </ul>

          <div
            className="zl-row-between"
            style={{
              padding: "10px 12px",
              borderRadius: "var(--radius-sm)",
              background: "var(--surface-2)",
              border: "1px solid var(--line)",
            }}
          >
            <span className="small zl-muted">Liberação imediata após o pagamento</span>
            {preco ? (
              <span className="data-lg" style={{ color: "var(--signal-ink)" }}>
                {preco}
              </span>
            ) : null}
          </div>

          <div className="zl-stack" style={{ gap: "var(--space-2)" }}>
            <Button
              as="a"
              href={href}
              target="_blank"
              rel="noopener noreferrer"
              variant="primary"
              size="lg"
              block
              iconRight="seta"
            >
              Liberar acesso antecipado
            </Button>

            <Button variant="ghost" size="sm" block onClick={onFechar}>
              Continuar aguardando a liberação normal
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
