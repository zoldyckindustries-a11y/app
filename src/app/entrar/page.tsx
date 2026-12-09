import Link from "next/link";
import { redirect } from "next/navigation";
import FormularioEntrada from "@/components/FormularioEntrada";
import { Card, Icon, Logo, Tag } from "@/components/zl/ZapLensDS";
import { URL_VENDAS } from "@/lib/config";
import { contaAtual } from "@/lib/sessao";

export const dynamic = "force-dynamic";

const AVISOS: Record<string, string> = {
  "sem-dados":
    "Não foi possível identificar sua sessão automaticamente. Se você acabou de comprar, o acesso chega no e-mail do pagamento em alguns minutos — ou entre abaixo.",
  "link-expirado":
    "Esse link de acesso expirou. Entre com o e-mail da compra.",
  "senha-alterada": "Senha alterada. Entre com a senha nova.",
};

const ERROS: Record<string, string> = {
  config: "A plataforma está sem configuração de banco. Avise o suporte.",
  falha: "Algo falhou ao abrir seu acesso. Tente entrar manualmente.",
};

export default async function Entrar({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  if (await contaAtual()) redirect("/relatorio");

  const params = await searchParams;
  const texto = (v: string | string[] | undefined) =>
    Array.isArray(v) ? v[0] : v;

  const aviso = AVISOS[texto(params.origem) ?? ""] ?? "";
  const erro = ERROS[texto(params.erro) ?? ""] ?? "";

  return (
    <main
      className="zl-app"
      style={{
        minHeight: "100dvh",
        display: "flex",
        flexDirection: "column",
        justifyContent: "space-between",
        padding: "var(--space-6) var(--space-4)",
        maxWidth: 480,
        margin: "0 auto",
      }}
    >
      {/* Topo */}
      <div className="zl-row-between">
        <Logo size={24} />
        <Tag tone="trace" dot>
          Acesso liberado
        </Tag>
      </div>

      {/* Centro */}
      <div
        className="zl-stack"
        style={{ marginTop: "auto", marginBottom: "auto", padding: "var(--space-6) 0" }}
      >
        <Card
          tone="hero"
          brackets
          eyebrow="AUTENTICAÇÃO · SESSÃO PRIVADA"
          title="Pronto, seu acesso chegou."
          titleAs="h1"
          subtitle="Informe o e-mail da compra para abrir o seu dossiê."
        >
          {erro ? (
            <div
              className="small"
              style={{
                padding: "10px 12px",
                borderRadius: "var(--radius-sm)",
                background: "var(--stamp-soft)",
                border: "1px solid var(--stamp)",
                color: "var(--stamp)",
              }}
            >
              {erro}
            </div>
          ) : null}

          {aviso && !erro ? (
            <div
              className="small"
              style={{
                padding: "10px 12px",
                borderRadius: "var(--radius-sm)",
                background: "var(--signal-soft)",
                border: "1px solid var(--line-strong)",
                color: "var(--signal-ink)",
              }}
            >
              {aviso}
            </div>
          ) : null}

          <FormularioEntrada />
        </Card>

        <div style={{ textAlign: "center", display: "grid", gap: "var(--space-2)" }}>
          <p className="small zl-muted" style={{ margin: 0 }}>
            Não consegue entrar? Fale com o suporte pelo mesmo canal da compra.
          </p>
          <div>
            <Link
              href={URL_VENDAS}
              className="data zl-muted"
              style={{ textDecoration: "underline", textUnderlineOffset: 4 }}
            >
              Ainda não fez a consulta
            </Link>
          </div>
        </div>
      </div>

      {/* Rodapé de segurança */}
      <div
        className="zl-row zl-faint"
        style={{ justifyContent: "center", fontFamily: "var(--font-mono)", fontSize: 11 }}
      >
        <Icon name="cadeado" size={13} color="var(--signal-ink)" />
        <span>CONEXÃO CRIPTOGRAFADA · SESSÃO PRIVADA</span>
      </div>
    </main>
  );
}
