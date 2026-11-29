"use client";

import { useState } from "react";
import { Eye, EyeOff, Loader2 } from "lucide-react";

const ESTILO =
  "w-full rounded-xl border border-base-line bg-base-card px-4 py-3 text-[15px] text-texto placeholder:text-texto-dim focus:border-acento focus:outline-none";

export function Campo({
  id,
  rotulo,
  dica,
  className = "",
  ...props
}: React.InputHTMLAttributes<HTMLInputElement> & {
  id: string;
  rotulo: string;
  dica?: string;
}) {
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-medium text-texto-mute">
        {rotulo}
      </label>
      <input id={id} name={id} className={`${ESTILO} ${className}`} {...props} />
      {dica ? <p className="mt-1.5 text-[11.5px] text-texto-dim">{dica}</p> : null}
    </div>
  );
}

/** Campo de senha com o botão de mostrar/esconder. */
export function CampoSenha({
  id,
  rotulo,
  dica,
  ...props
}: Omit<React.InputHTMLAttributes<HTMLInputElement>, "type"> & {
  id: string;
  rotulo: string;
  dica?: string;
}) {
  const [visivel, setVisivel] = useState(false);
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-medium text-texto-mute">
        {rotulo}
      </label>
      <div className="relative">
        <input
          id={id}
          name={id}
          type={visivel ? "text" : "password"}
          className={`${ESTILO} pr-12`}
          {...props}
        />
        <button
          type="button"
          onClick={() => setVisivel((v) => !v)}
          aria-label={visivel ? "Esconder senha" : "Mostrar senha"}
          className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-texto-dim hover:text-texto-mute"
        >
          {visivel ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
        </button>
      </div>
      {dica ? <p className="mt-1.5 text-[11.5px] text-texto-dim">{dica}</p> : null}
    </div>
  );
}

export function Erro({ texto }: { texto: string }) {
  if (!texto) return null;
  return (
    <p
      role="alert"
      className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-[13px] leading-snug text-red-300"
    >
      {texto}
    </p>
  );
}

export function Botao({
  enviando,
  rotulo,
  rotuloEnviando,
  disabled,
}: {
  enviando: boolean;
  rotulo: string;
  rotuloEnviando: string;
  disabled?: boolean;
}) {
  return (
    <button
      type="submit"
      disabled={disabled || enviando}
      className="flex w-full items-center justify-center gap-2 rounded-xl bg-acento px-4 py-3.5 text-[15px] font-semibold text-white transition enabled:hover:bg-acento-deep disabled:cursor-not-allowed disabled:opacity-40"
    >
      {enviando ? (
        <>
          <Loader2 className="h-4 w-4 animate-spin" />
          {rotuloEnviando}
        </>
      ) : (
        rotulo
      )}
    </button>
  );
}

/** "(43) 9 9999-9999" conforme a pessoa digita. */
export function mascararTelefone(bruto: string): string {
  const d = bruto.replace(/\D/g, "").slice(0, 11);
  if (d.length <= 2) return d;
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 3)} ${d.slice(3, 7)}-${d.slice(7)}`;
}

/** POST JSON e devolve a mensagem de erro do servidor, ou "" se deu certo. */
export async function enviarJson(url: string, corpo: unknown): Promise<string> {
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(corpo),
    });
    if (res.ok) return "";
    const dados = await res.json().catch(() => ({}));
    return dados?.erro ?? "Algo deu errado. Tente de novo.";
  } catch {
    return "Sem conexão. Verifique a internet e tente de novo.";
  }
}
