"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Botao, CampoSenha, Erro, enviarJson } from "./Campo";

const SENHA_MIN = 8;

/**
 * Criar (primeira vez, já logado pelo link/redirect) ou trocar a senha.
 * `temSenha` decide se pede a senha atual.
 */
export default function FormularioDefinirSenha({ temSenha }: { temSenha: boolean }) {
  const router = useRouter();
  const [atual, setAtual] = useState("");
  const [senha, setSenha] = useState("");
  const [confirmacao, setConfirmacao] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [salvo, setSalvo] = useState(false);

  const podeEnviar =
    (!temSenha || atual.length > 0) && senha.length >= SENHA_MIN && confirmacao.length > 0;

  async function enviar(evento: React.FormEvent) {
    evento.preventDefault();
    if (!podeEnviar || enviando) return;
    if (senha !== confirmacao) {
      setErro("As duas senhas não são iguais.");
      return;
    }
    setEnviando(true);
    setErro("");
    const problema = await enviarJson("/api/senha/alterar", {
      senhaAtual: temSenha ? atual : undefined,
      senha,
    });
    setEnviando(false);
    if (problema) {
      setErro(problema);
      return;
    }
    setSalvo(true);
    router.replace("/relatorio");
    router.refresh();
  }

  return (
    <form onSubmit={enviar} className="mt-6 space-y-4" noValidate>
      {temSenha ? (
        <CampoSenha
          id="atual"
          rotulo="Senha atual"
          autoComplete="current-password"
          value={atual}
          onChange={(e) => setAtual(e.target.value)}
        />
      ) : null}
      <CampoSenha
        id="senha"
        rotulo={temSenha ? "Nova senha" : "Crie sua senha"}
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
        enviando={enviando || salvo}
        rotulo={temSenha ? "Trocar senha" : "Salvar senha"}
        rotuloEnviando="Salvando"
        disabled={!podeEnviar}
      />
    </form>
  );
}
