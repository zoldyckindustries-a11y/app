import { redirect } from "next/navigation";
import LogWebhooks from "@/components/LogWebhooks";
import { adminAutenticado } from "@/lib/admin";

export const dynamic = "force-dynamic";

export default async function PaginaWebhooks() {
  if (!(await adminAutenticado())) redirect("/admin");
  return <LogWebhooks />;
}
