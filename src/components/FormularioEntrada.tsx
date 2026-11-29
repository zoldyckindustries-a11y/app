"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Botao, Campo, CampoSenha, Erro, enviarJson, mascararTelefone } from "./Campo";

/**
 * Login: telefone OU e-mail + senha.
 *
 * Se a pessoa começa digitando número, o campo aplica a máscara de telefone;
 * se aparece uma letra ou "@", vira campo de e-mail livre.
 */
export default function FormularioEntrada() {
  const router = useRouter();
  const [login, setLogin] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [enviando, setEnviando] = useState(false);

  const ehTelefone = login !== "" && !/[a-z@]/i.test(login);
  const valorLogin = ehTelefone ? login.replace(/\D/g, "") : login.trim();
  const podeEnviar =
    (ehTelefone ? valorLogin.length >= 10 : valorLogin.includes("@")) && senha.length > 0;

  async function enviar(evento: React.FormEvent) {
    evento.preventDefault();
    if (!podeEnviar || enviando) return;
    setEnviando(true);
    setErro("");
    const problema = await enviarJson("/api/entrar", { login: valorLogin, senha });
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
        id="login"
        rotulo="Telefone ou e-mail da compra"
        type="text"
        inputMode={ehTelefone || login === "" ? "tel" : "email"}
        autoComplete="username"
        autoCapitalize="none"
        spellCheck={false}
        placeholder="(00) 0 0000-0000 ou voce@email.com"
        value={login}
        onChange={(e) => {
          const v = e.target.value;
          setLogin(/[a-z@]/i.test(v) ? v : mascararTelefone(v));
        }}
      />
      <CampoSenha
        id="senha"
        rotulo="Senha"
        autoComplete="current-password"
        value={senha}
        onChange={(e) => setSenha(e.target.value)}
      />
      <Erro texto={erro} />
      <Botao enviando={enviando} rotulo="Entrar" rotuloEnviando="Entrando" disabled={!podeEnviar} />
    </form>
  );
}
