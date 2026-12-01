import { ShieldCheck } from "lucide-react";
import LoginAdmin from "@/components/LoginAdmin";
import PainelAdmin from "@/components/PainelAdmin";
import { adminAutenticado, adminConfigurado } from "@/lib/admin";
import { bancoConfigurado, prisma } from "@/lib/db";
import { emailConfigurado } from "@/lib/email";

export const dynamic = "force-dynamic";

export default async function PaginaAdmin() {
  if (!adminConfigurado()) {
    return (
      <main className="mx-auto flex min-h-dvh w-full max-w-[28rem] flex-col justify-center px-4 py-10">
        <div className="rounded-2xl border border-base-line bg-base-raise p-5">
          <div className="flex items-center gap-2 text-alerta">
            <ShieldCheck className="h-5 w-5" />
            <span className="text-[13px] font-bold uppercase tracking-wider">
              Admin não configurado
            </span>
          </div>
          <p className="mt-3 text-[13.5px] leading-relaxed text-texto-mute">
            Defina a variável de ambiente{" "}
            <code className="rounded bg-base-panel px-1.5 py-0.5 font-mono text-texto">
              ADMIN_SENHA
            </code>{" "}
            no <code className="font-mono">.dev.vars</code> (local) ou no painel
            da Cloudflare para liberar o acesso ao{" "}
            <code className="font-mono">/admin</code>.
          </p>
        </div>
      </main>
    );
  }

  if (!(await adminAutenticado())) {
    return <LoginAdmin />;
  }

  const contas = bancoConfigurado()
    ? await prisma().conta.findMany({
        orderBy: { criadoEm: "desc" },
        take: 60,
        select: {
          telefone: true,
          email: true,
          comprador: true,
          nome: true,
          alvoTelefone: true,
          codigo: true,
          criadoEm: true,
          pago: true,
          upsell1: true,
          upsell2: true,
        },
      })
    : [];

  return (
    <PainelAdmin
      contasIniciais={contas.map((c) => ({
        ...c,
        criadoEm: c.criadoEm.getTime(),
      }))}
      resendAtivo={emailConfigurado()}
    />
  );
}
