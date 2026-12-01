"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Botao, Campo, CampoSenha, Erro, enviarJson, mascararTelefone } from "./Campo";

const SENHA_MIN = 8;

/** Primeiro acesso / esqueci a senha: telefone + código do e-mail + senha nova. */
export default function FormularioCriarSenha() {
  const router = useRouter();
  const [telefone, setTelefone] = useState("");
  const [codigo, setCodigo] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmacao, setConfirmacao] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  const digitos = telefone.replace(/\D/g, "");
  const podeEnviar =
    digitos.length >= 10 && codigo.length === 4 && senha.length >= SENHA_MIN && confirmacao.length > 0;

  async function enviar(evento: React.FormEvent) {
    evento.preventDefault();
    if (!podeEnviar || enviando) return;
    if (senha !== confirmacao) {
      setErro("As duas senhas não são iguais.");
      return;
    }
    setEnviando(true);
    setErro("");
    const problema = await enviarJson("/api/senha/criar", { telefone: digitos, codigo, senha });
    if (problema) {
      setErro(problema);
      setEnviando(false);
      return;
    }
    router.replace("/relatorio");
    router.refresh();
  }

  return (
    <form onSubmit={enviar} className="mt-6 space-y-4" noValidate>
      <Campo
        id="telefone"
        rotulo="Telefone da compra"
        type="tel"
        inputMode="numeric"
        autoComplete="tel"
        placeholder="(00) 0 0000-0000"
        value={telefone}
        onChange={(e) => setTelefone(mascararTelefone(e.target.value))}
      />
      <Campo
        id="codigo"
        rotulo="Código de 4 dígitos"
        dica="Está no e-mail de liberação do relatório."
        type="text"
        inputMode="numeric"
        maxLength={4}
        autoComplete="one-time-code"
        placeholder="0000"
        value={codigo}
        onChange={(e) => setCodigo(e.target.value.replace(/\D/g, "").slice(0, 4))}
        className="font-mono text-[18px] tracking-[0.3em] placeholder:tracking-[0.3em]"
      />
      <CampoSenha
        id="senha"
        rotulo="Nova senha"
        dica={`Pelo menos ${SENHA_MIN} caracteres, misturando letras e números.`}
        autoComplete="new-password"
        value={senha}
        onChange={(e) => setSenha(e.target.value)}
      />
      <CampoSenha
        id="confirmacao"
        rotulo="Repita a senha"
        autoComplete="new-password"
        value={confirmacao}
        onChange={(e) => setConfirmacao(e.target.value)}
      />
      <Erro texto={erro} />
      <Botao
        enviando={enviando}
        rotulo="Salvar senha e entrar"
        rotuloEnviando="Salvando"
        disabled={!podeEnviar}
      />
    </form>
  );
}
