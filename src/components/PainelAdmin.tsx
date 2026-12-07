"use client";

import { useState } from "react";
import Link from "next/link";
import {
  BarChart3,
  Check,
  Copy,
  KeyRound,
  LogOut,
  Mail,
  Pencil,
  Plus,
  RefreshCw,
  Search,
  ShieldCheck,
  Trash2,
  Unlock,
  Webhook,
} from "lucide-react";
import { PRAZO_MS } from "@/lib/config";
import { mascararTelefone } from "./Campo";

export interface ContaAdmin {
  telefone: string;
  email: string;
  comprador: string;
  nome: string;
  alvoTelefone: string;
  codigo: string;
  criadoEm: number;
  pago: boolean;
  upsell1: boolean;
  upsell2: boolean;
}

function formatarTel(d: string): string {
  const n = (d ?? "").replace(/\D/g, "");
  if (/^00\d{9}$/.test(n)) return "sem telefone";
  if (n.length === 11) return `(${n.slice(0, 2)}) ${n.slice(2, 3)} ${n.slice(3, 7)}-${n.slice(7)}`;
  if (n.length === 10) return `(${n.slice(0, 2)}) ${n.slice(2, 6)}-${n.slice(6)}`;
  return d;
}

const DATA_CURTA = new Intl.DateTimeFormat("pt-BR", {
  day: "2-digit",
  month: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  timeZone: "America/Sao_Paulo",
});

export default function PainelAdmin({
  contasIniciais,
  resendAtivo,
}: {
  contasIniciais: ContaAdmin[];
  resendAtivo: boolean;
}) {
  const [contas, setContas] = useState<ContaAdmin[]>(contasIniciais);
  const [busca, setBusca] = useState("");
  const [carregandoLista, setCarregandoLista] = useState(false);

  // Formulário de criação
  const [telefone, setTelefone] = useState("");
  const [email, setEmail] = useState("");
  const [nome, setNome] = useState("");
  const [alvoTelefone, setAlvoTelefone] = useState("");
  const [upsell1, setUpsell1] = useState(false);
  const [upsell2, setUpsell2] = useState(false);
  const [liberarAgora, setLiberarAgora] = useState(false);
  const [enviarEmail, setEnviarEmail] = useState(resendAtivo);
  const [criando, setCriando] = useState(false);
  const [erroForm, setErroForm] = useState("");
  const [recemCriada, setRecemCriada] = useState<{
    telefone: string;
    codigo: string;
    email: string;
    emailEnviado: boolean;
    erroEmail?: string;
  } | null>(null);
  const [copiado, setCopiado] = useState<string | null>(null);
  const [avisoLinha, setAvisoLinha] = useState<string>("");

  async function atualizarLista(filtro = busca) {
    setCarregandoLista(true);
    try {
      const qs = filtro.trim() ? `?q=${encodeURIComponent(filtro.trim())}` : "";
      const r = await fetch(`/api/admin/contas${qs}`);
      const j = await r.json();
      if (r.ok && Array.isArray(j.contas)) {
        setContas(j.contas);
      }
    } finally {
      setCarregandoLista(false);
    }
  }

  async function criarUsuario(e: React.FormEvent) {
    e.preventDefault();
    if (criando) return;
    setCriando(true);
    setErroForm("");
    setRecemCriada(null);

    try {
      const r = await fetch("/api/admin/contas", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          telefone: telefone.replace(/\D/g, ""),
          email: email.trim(),
          nome: nome.trim(),
          alvoTelefone: alvoTelefone.replace(/\D/g, ""),
          upsell1,
          upsell2,
          liberarAgora,
          enviarEmail,
        }),
      });
      const j = await r.json();
      if (!r.ok) {
        setErroForm(j.erro ?? "Não foi possível criar o usuário.");
        return;
      }

      setRecemCriada({
        telefone: j.conta.telefone,
        codigo: j.conta.codigo,
        email: j.conta.email,
        emailEnviado: Boolean(j.emailEnviado),
        erroEmail: j.erroEmail || undefined,
      });
      setTelefone("");
      setEmail("");
      setNome("");
      setAlvoTelefone("");
      setUpsell1(false);
      setUpsell2(false);
      setLiberarAgora(false);
      await atualizarLista("");
      setBusca("");
    } catch {
      setErroForm("Erro de conexão ao criar usuário.");
    } finally {
      setCriando(false);
    }
  }

  async function executarAcao(
    tel: string,
    acao:
      | "liberar_agora"
      | "alternar_pago"
      | "alternar_upsell1"
      | "alternar_upsell2"
      | "novo_codigo"
      | "reenviar_email"
      | "editar_nome",
    extra: Record<string, string> = {}
  ) {
    setAvisoLinha("");
    const r = await fetch("/api/admin/contas", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ telefone: tel, acao, ...extra }),
    });
    const j = await r.json();
    if (!r.ok) {
      setAvisoLinha(j.erro ?? "Falha ao atualizar usuário.");
      return;
    }
    if (acao === "reenviar_email") {
      setAvisoLinha(`E-mail reenviado para ${formatarTel(tel)}.`);
      return;
    }
    if (j.conta) {
      setContas((prev) =>
        prev.map((c) => (c.telefone === tel ? j.conta : c))
      );
    }
  }

  function editarNome(c: ContaAdmin) {
    const sugestao = c.comprador || c.email;
    const nome = window.prompt(`Nome do cliente (${c.email || formatarTel(c.telefone)}):`, sugestao);
    if (nome === null) return;
    executarAcao(c.telefone, "editar_nome", { nome });
  }

  async function excluirConta(tel: string) {
    if (!window.confirm(`Excluir o usuário ${formatarTel(tel)}?`)) return;
    setAvisoLinha("");
    const r = await fetch("/api/admin/contas", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ telefone: tel }),
    });
    if (r.ok) {
      setContas((prev) => prev.filter((c) => c.telefone !== tel));
    }
  }

  function copiar(texto: string, id: string) {
    navigator.clipboard.writeText(texto);
    setCopiado(id);
    setTimeout(() => setCopiado(null), 1500);
  }

  return (
    <div className="min-h-dvh pb-16">
      <header className="sticky top-0 z-20 border-b border-base-line bg-base/95 backdrop-blur">
        <div className="mx-auto flex h-14 w-full max-w-[42rem] items-center justify-between gap-3 px-4">
          <div className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-zap" />
            <span className="text-[14px] font-bold tracking-tight text-texto">
              ZapLens
            </span>
            <span className="rounded-full border border-zap/30 bg-zap/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-zap">
              Admin
            </span>
          </div>

          <div className="flex items-center gap-1">
          <Link
            href="/admin/analytics"
            className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[12px] text-texto-dim transition hover:text-texto"
          >
            <BarChart3 className="h-3.5 w-3.5" />
            Analytics
          </Link>
          <Link
            href="/admin/webhooks"
            className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[12px] text-texto-dim transition hover:text-texto"
          >
            <Webhook className="h-3.5 w-3.5" />
            Webhooks
          </Link>
          <form action="/api/admin/sair" method="post">
            <button
              type="submit"
              className="flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[12px] text-texto-dim transition hover:text-texto"
            >
              <LogOut className="h-3.5 w-3.5" />
              Sair
            </button>
          </form>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[42rem] space-y-6 px-4 pt-6">
        {/* Criar usuário */}
        <section className="rounded-2xl border border-base-line bg-base-raise p-4 sm:p-5">
          <div className="flex items-center justify-between gap-2">
            <h1 className="flex items-center gap-2 text-[17px] font-bold text-texto">
              <Plus className="h-4 w-4 text-zap" />
              Criar novo usuário
            </h1>
            <span
              className={`rounded-full px-2 py-0.5 text-[10.5px] font-medium ${
                resendAtivo
                  ? "bg-zap/10 text-zap"
                  : "bg-alerta/15 text-alerta"
              }`}
            >
              {resendAtivo ? "Resend ativo" : "Resend sem remetente"}
            </span>
          </div>

          <form onSubmit={criarUsuario} className="mt-4 space-y-3.5" noValidate>
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-[12px] font-medium text-texto-mute">
                  Telefone de login *
                </label>
                <input
                  type="tel"
                  inputMode="tel"
                  placeholder="(00) 0 0000-0000"
                  value={telefone}
                  onChange={(e) => setTelefone(mascararTelefone(e.target.value))}
                  className="w-full rounded-xl border border-base-line bg-base-card px-3.5 py-2.5 text-[14px] text-texto placeholder:text-texto-dim focus:border-zap focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-medium text-texto-mute">
                  E-mail (para envio via Resend)
                </label>
                <input
                  type="email"
                  placeholder="cliente@email.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-xl border border-base-line bg-base-card px-3.5 py-2.5 text-[14px] text-texto placeholder:text-texto-dim focus:border-zap focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-medium text-texto-mute">
                  Nome do alvo (opcional)
                </label>
                <input
                  type="text"
                  placeholder="Ex.: João"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  className="w-full rounded-xl border border-base-line bg-base-card px-3.5 py-2.5 text-[14px] text-texto placeholder:text-texto-dim focus:border-zap focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-[12px] font-medium text-texto-mute">
                  Telefone do alvo (se diferente)
                </label>
                <input
                  type="tel"
                  inputMode="tel"
                  placeholder="(00) 0 0000-0000"
                  value={alvoTelefone}
                  onChange={(e) => setAlvoTelefone(mascararTelefone(e.target.value))}
                  className="w-full rounded-xl border border-base-line bg-base-card px-3.5 py-2.5 text-[14px] text-texto placeholder:text-texto-dim focus:border-zap focus:outline-none"
                />
              </div>
            </div>

            <div className="flex flex-wrap gap-x-5 gap-y-2 pt-1 text-[12.5px] text-texto-mute">
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={upsell1}
                  onChange={(e) => setUpsell1(e.target.checked)}
                  className="h-4 w-4 accent-[#25D366]"
                />
                Upsell 1 (Apps)
              </label>
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={upsell2}
                  onChange={(e) => setUpsell2(e.target.checked)}
                  className="h-4 w-4 accent-[#25D366]"
                />
                Upsell 2 (Extra)
              </label>
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={liberarAgora}
                  onChange={(e) => setLiberarAgora(e.target.checked)}
                  className="h-4 w-4 accent-[#25D366]"
                />
                Liberar todas as seções agora
              </label>
              <label className="flex cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={enviarEmail}
                  onChange={(e) => setEnviarEmail(e.target.checked)}
                  className="h-4 w-4 accent-[#25D366]"
                />
                Enviar acesso por e-mail
              </label>
            </div>

            {erroForm ? (
              <p className="rounded-xl border border-red-500/30 bg-red-500/10 px-3.5 py-2.5 text-[12.5px] text-red-300">
                {erroForm}
              </p>
            ) : null}

            {recemCriada ? (
              <div className="rounded-xl border border-zap/30 bg-zap/10 p-3.5 text-[12.5px]">
                <p className="font-bold text-zap">Usuário criado com sucesso!</p>
                <div className="mt-2 flex flex-wrap items-center gap-3 font-mono text-[13px] text-texto">
                  <span>Login: {formatarTel(recemCriada.telefone)}</span>
                  <span>Código: {recemCriada.codigo}</span>
                  <button
                    type="button"
                    onClick={() =>
                      copiar(
                        `Login: ${formatarTel(recemCriada.telefone)} | Código: ${recemCriada.codigo}`,
                        "novo"
                      )
                    }
                    className="inline-flex items-center gap-1 rounded-md bg-base-panel px-2 py-1 font-sans text-[11px] font-medium text-texto-mute hover:text-texto"
                  >
                    {copiado === "novo" ? (
                      <Check className="h-3 w-3 text-zap" />
                    ) : (
                      <Copy className="h-3 w-3" />
                    )}
                    {copiado === "novo" ? "Copiado" : "Copiar"}
                  </button>
                </div>
                {recemCriada.emailEnviado ? (
                  <p className="mt-1.5 text-[11.5px] text-texto-mute">
                    E-mail enviado via Resend para {recemCriada.email}.
                  </p>
                ) : recemCriada.erroEmail ? (
                  <p className="mt-1.5 text-[11.5px] text-alerta">
                    Conta criada, mas o e-mail não foi enviado: {recemCriada.erroEmail}
                  </p>
                ) : null}
              </div>
            ) : null}

            <button
              type="submit"
              disabled={criando || telefone.replace(/\D/g, "").length < 10}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-zap px-4 py-3 text-[14px] font-bold text-base transition hover:bg-zap/90 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <Plus className="h-4 w-4" />
              {criando ? "Criando usuário..." : "Criar usuário"}
            </button>
          </form>
        </section>

        {/* Lista de usuários */}
        <section className="rounded-2xl border border-base-line bg-base-raise p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-[16px] font-bold text-texto">
              Usuários ({contas.length})
            </h2>
            <div className="flex flex-1 items-center gap-2 sm:max-w-xs">
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-texto-dim" />
                <input
                  type="text"
                  placeholder="Buscar telefone, e-mail, nome..."
                  value={busca}
                  onChange={(e) => setBusca(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") atualizarLista(busca);
                  }}
                  className="w-full rounded-xl border border-base-line bg-base-card py-2 pl-8 pr-3 text-[12.5px] text-texto placeholder:text-texto-dim focus:border-zap focus:outline-none"
                />
              </div>
              <button
                type="button"
                onClick={() => atualizarLista(busca)}
                disabled={carregandoLista}
                className="rounded-xl border border-base-line bg-base-panel p-2 text-texto-mute transition hover:text-texto"
                title="Atualizar lista"
              >
                <RefreshCw
                  className={`h-4 w-4 ${carregandoLista ? "animate-spin text-zap" : ""}`}
                />
              </button>
            </div>
          </div>

          {avisoLinha ? (
            <p className="mt-3 rounded-xl border border-zap/25 bg-zap/10 px-3 py-2 text-[12px] text-texto">
              {avisoLinha}
            </p>
          ) : null}

          <div className="mt-4 space-y-2.5">
            {contas.length === 0 ? (
              <p className="py-6 text-center text-[13px] text-texto-dim">
                Nenhum usuário encontrado.
              </p>
            ) : (
              contas.map((c) => {
                const liberado = Date.now() - c.criadoEm >= PRAZO_MS;
                return (
                  <div
                    key={c.telefone}
                    className="rounded-xl border border-base-line bg-base-card p-3.5"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-2">
                      <div className="min-w-0">
                        <button
                          type="button"
                          onClick={() => editarNome(c)}
                          className="group mb-1 flex max-w-full items-center gap-1.5 text-left"
                          title="Editar nome"
                        >
                          <span
                            className="truncate text-[15px] font-bold text-texto"
                          >
                            {c.comprador || c.email || "Sem nome"}
                          </span>
                          <Pencil className="h-3 w-3 shrink-0 text-texto-dim group-hover:text-texto" />
                        </button>
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="font-mono text-[13px] font-semibold text-texto-mute">
                            {formatarTel(c.telefone)}
                          </span>
                          <span className="rounded-md bg-zap/15 px-2 py-0.5 font-mono text-[12px] font-bold tracking-widest text-zap">
                            {c.codigo}
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              copiar(`${c.email || c.telefone} / ${c.codigo}`, c.telefone)
                            }
                            className="text-texto-dim hover:text-texto"
                            title="Copiar login e código"
                          >
                            {copiado === c.telefone ? (
                              <Check className="h-3.5 w-3.5 text-zap" />
                            ) : (
                              <Copy className="h-3.5 w-3.5" />
                            )}
                          </button>
                        </div>
                        <p className="mt-0.5 truncate text-[12px] text-texto-mute">
                          {[c.comprador ? c.email : "", c.nome ? `alvo: ${c.nome}` : ""]
                            .filter(Boolean)
                            .join(" · ")}
                        </p>
                      </div>

                      <div className="flex flex-wrap gap-1.5 text-[10px] font-semibold uppercase tracking-wide">
                        <span
                          className={`rounded-full px-2 py-0.5 ${
                            c.pago
                              ? "bg-zap/15 text-zap"
                              : "bg-red-500/15 text-red-300"
                          }`}
                        >
                          {c.pago ? "Ativo" : "Bloqueado"}
                        </span>
                        <span
                          className={`rounded-full px-2 py-0.5 ${
                            liberado
                              ? "bg-zap/10 text-zap"
                              : "bg-base-panel text-texto-dim"
                          }`}
                        >
                          {liberado ? "7d liberado" : "Em contagem"}
                        </span>
                        {c.upsell1 ? (
                          <span className="rounded-full bg-base-panel px-2 py-0.5 text-texto-mute">
                            Apps
                          </span>
                        ) : null}
                        {c.upsell2 ? (
                          <span className="rounded-full bg-base-panel px-2 py-0.5 text-texto-mute">
                            Extra
                          </span>
                        ) : null}
                      </div>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2 border-t border-base-line pt-2.5">
                      <span className="text-[11px] text-texto-dim">
                        Criado em {DATA_CURTA.format(new Date(c.criadoEm))}
                      </span>

                      <div className="flex flex-wrap gap-1.5">
                        {!liberado ? (
                          <button
                            type="button"
                            onClick={() => executarAcao(c.telefone, "liberar_agora")}
                            className="inline-flex items-center gap-1 rounded-lg border border-base-line bg-base-panel px-2 py-1 text-[11px] font-medium text-texto-mute hover:text-texto"
                          >
                            <Unlock className="h-3 w-3 text-zap" />
                            Liberar 7d
                          </button>
                        ) : null}
                        {c.email ? (
                          <button
                            type="button"
                            onClick={() => executarAcao(c.telefone, "reenviar_email")}
                            className="inline-flex items-center gap-1 rounded-lg border border-base-line bg-base-panel px-2 py-1 text-[11px] font-medium text-texto-mute hover:text-texto"
                          >
                            <Mail className="h-3 w-3" />
                            E-mail
                          </button>
                        ) : null}
                        <button
                          type="button"
                          onClick={() => executarAcao(c.telefone, "novo_codigo")}
                          className="inline-flex items-center gap-1 rounded-lg border border-base-line bg-base-panel px-2 py-1 text-[11px] font-medium text-texto-mute hover:text-texto"
                        >
                          <KeyRound className="h-3 w-3" />
                          Novo código
                        </button>
                        <button
                          type="button"
                          onClick={() => executarAcao(c.telefone, "alternar_upsell1")}
                          className="rounded-lg border border-base-line bg-base-panel px-2 py-1 text-[11px] font-medium text-texto-mute hover:text-texto"
                        >
                          {c.upsell1 ? "- Upsell 1" : "+ Upsell 1"}
                        </button>
                        <button
                          type="button"
                          onClick={() => executarAcao(c.telefone, "alternar_pago")}
                          className="rounded-lg border border-base-line bg-base-panel px-2 py-1 text-[11px] font-medium text-texto-mute hover:text-texto"
                        >
                          {c.pago ? "Bloquear" : "Ativar"}
                        </button>
                        <button
                          type="button"
                          onClick={() => excluirConta(c.telefone)}
                          className="inline-flex items-center gap-1 rounded-lg border border-red-500/20 bg-red-500/10 px-2 py-1 text-[11px] font-medium text-red-300 hover:bg-red-500/20"
                          title="Excluir usuário"
                        >
                          <Trash2 className="h-3 w-3" />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
