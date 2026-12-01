"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Botao, Campo, Erro, enviarJson, mascararTelefone } from "./Campo";

/**
 * Login: telefone com DDD + código numérico de 4 dígitos.
 */
export default function FormularioEntrada() {
  const router = useRouter();
  const [telefone, setTelefone] = useState("");
  const [codigo, setCodigo] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  const digitosTelefone = telefone.replace(/\D/g, "");
  const podeEnviar = digitosTelefone.length >= 10 && codigo.length === 4;

  async function enviar(evento: React.FormEvent) {
    evento.preventDefault();
    if (!podeEnviar || enviando) return;
    setEnviando(true);
    setErro("");
    const problema = await enviarJson("/api/entrar", {
      telefone: digitosTelefone,
      codigo,
    });
    if (problema) {
      setErro(problema);
      setEnviando(false);
      return;
    }
    // replace, não push: o botão voltar não deve retornar ao login.
    router.replace("/relatorio");
    router.refresh();
  }

  return (
    <form onSubmit={enviar} className="mt-6 space-y-4" noValidate>
      <Campo
        id="telefone"
        rotulo="Telefone da compra"
        type="tel"
        inputMode="tel"
        autoComplete="tel"
        placeholder="(00) 0 0000-0000"
        value={telefone}
        onChange={(e) => setTelefone(mascararTelefone(e.target.value))}
      />
      <Campo
        id="codigo"
        rotulo="Código de 4 dígitos"
        type="text"
        inputMode="numeric"
        pattern="[0-9]*"
        maxLength={4}
        autoComplete="one-time-code"
        placeholder="0000"
        className="text-center font-mono text-[20px] tracking-[0.5em]"
        value={codigo}
        onChange={(e) => setCodigo(e.target.value.replace(/\D/g, "").slice(0, 4))}
      />
      <Erro texto={erro} />
      <Botao
        enviando={enviando}
        rotulo="Entrar"
        rotuloEnviando="Entrando"
        disabled={!podeEnviar}
      />
    </form>
  );
}
