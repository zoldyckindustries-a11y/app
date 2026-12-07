"use client";

import { useEffect } from "react";
import {
  ArrowUpRight,
  CheckCircle2,
  Clock,
  Infinity as InfinityIcon,
  Sparkles,
  X,
  Zap,
} from "lucide-react";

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
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/80 p-3 backdrop-blur-md sm:items-center sm:p-4"
      onClick={onFechar}
      role="dialog"
      aria-modal="true"
      aria-label="Acesso Antecipado"
    >
      <div
        className="animate-subir w-full max-w-md overflow-hidden rounded-3xl border border-zap/35 bg-base-DEFAULT shadow-[0_0_50px_rgba(184,255,0,0.14)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Topo com brilho */}
        <div className="hero-glow relative px-5 pb-5 pt-5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-zap/40 bg-zap/15 px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-zap">
              <Zap className="h-3 w-3" />
              Acesso Antecipado
            </span>
            <button
              type="button"
              onClick={onFechar}
              aria-label="Fechar"
              className="flex h-8 w-8 items-center justify-center rounded-full border border-base-line bg-base-raise/80 text-texto-mute transition hover:text-texto"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <h2 className="mt-4 text-[21px] font-extrabold leading-tight tracking-tight text-texto">
            Por que esperar {diasRestantes > 0 ? `${diasRestantes} dias` : "7 dias"} para ver tudo?
          </h2>
          <p className="mt-2 text-[13px] leading-relaxed text-texto-mute">
            Os dados do aparelho já foram extraídos e estão prontos nos nossos
            servidores. Pague apenas a{" "}
            <span className="font-semibold text-texto">taxa de antecipação</span>{" "}
            para pular a fila e desbloquear o dossiê inteiro agora.
          </p>
        </div>

        {/* Corpo */}
        <div className="space-y-4 px-5 pb-5 pt-4">
          {/* Bônus Acesso Vitalício */}
          <div className="flex items-start gap-3 rounded-2xl border border-zap/35 bg-zap/[0.08] p-3.5">
            <span className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-zap/20 text-zap">
              <InfinityIcon className="h-5 w-5" />
            </span>
            <div>
              <p className="flex items-center gap-1.5 text-[12px] font-bold text-zap">
                <Sparkles className="h-3.5 w-3.5" />
                Bônus Incluso: Acesso Vitalício
              </p>
              <p className="mt-0.5 text-[11.5px] leading-snug text-texto-mute">
                Antecipando hoje, você também leva o{" "}
                <span className="font-semibold text-texto">Acesso Vitalício</span>{" "}
                sem pagar nenhuma mensalidade ou renovação.
              </p>
            </div>
          </div>

          <ul className="space-y-2.5 text-[12.5px] text-texto">
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-zap" />
              <span>
                Libera mensagens apagadas, mídias 1x, áudios e localização na hora
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-zap" />
              <span>
                Remove imediatamente a espera progressiva de 7 dias
              </span>
            </li>
            <li className="flex items-start gap-2.5">
              <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0 text-zap" />
              <span>
                Acesso vitalício garantido + todas as atualizações futuras
              </span>
            </li>
          </ul>

          <div className="flex items-center justify-between rounded-2xl border border-base-line bg-base-raise px-4 py-3">
            <div className="flex items-center gap-2 text-[11.5px] text-texto-mute">
              <Clock className="h-3.5 w-3.5 text-zap" />
              <span>Liberação imediata após o pagamento</span>
            </div>
            {preco ? (
              <span className="font-mono text-[17px] font-extrabold text-zap">
                {preco}
              </span>
            ) : null}
          </div>

          <a
            href={href}
            target="_blank"
            rel="noopener noreferrer"
            className="flex w-full items-center justify-center gap-2 rounded-full bg-zap px-5 py-3.5 text-[14px] font-extrabold text-base shadow-[0_0_24px_rgba(184,255,0,0.32)] transition hover:bg-zap-dark"
          >
            Liberar Acesso Antecipado Agora
            <ArrowUpRight className="h-4 w-4" />
          </a>

          <button
            type="button"
            onClick={onFechar}
            className="block w-full py-1 text-center text-[12px] font-medium text-texto-dim transition hover:text-texto-mute"
          >
            Continuar aguardando a liberação normal
          </button>
        </div>
      </div>
    </div>
  );
}
