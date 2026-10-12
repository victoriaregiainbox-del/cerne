import { redirect } from "next/navigation";
import { CheckCircle2, XCircle } from "lucide-react";

import { auth } from "@/lib/auth/auth";
import { obterStatusIntegracao } from "@/lib/google/service";
import { obterPreferenciasNotificacao } from "@/lib/notifications/service";
import { ConfiguracoesGoogle } from "@/components/google/configuracoes-google";
import { PreferenciasNotificacoes } from "@/components/notifications/preferencias-notificacoes";
import { PreferenciaTraducaoCard } from "@/components/translation/preferencia-traducao-card";

export const metadata = {
  title: "Configurações — Cerne",
};

export default async function ConfiguracoesPage({
  searchParams,
}: {
  searchParams: Promise<{ google_ok?: string; google_erro?: string }>;
}) {
  const session = await auth();
  if (!session?.user?.id) redirect("/entrar");

  const [status, preferenciasNotificacao, params] = await Promise.all([
    obterStatusIntegracao(session.user.id),
    obterPreferenciasNotificacao(session.user.id),
    searchParams,
  ]);

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 space-y-6 px-4 py-6 sm:py-10 sm:px-6">
      <h1 className="text-2xl font-semibold text-fg">Configurações</h1>

      {params.google_ok ? (
        <div className="flex items-center gap-2 rounded-lg border border-success-soft-bg bg-success-soft-bg px-4 py-3 text-sm text-success-soft-fg">
          <CheckCircle2 className="h-4 w-4 shrink-0" /> {params.google_ok}
        </div>
      ) : null}
      {params.google_erro ? (
        <div className="flex items-center gap-2 rounded-lg border border-danger-soft-bg bg-danger-soft-bg px-4 py-3 text-sm text-danger-soft-fg">
          <XCircle className="h-4 w-4 shrink-0" /> {params.google_erro}
        </div>
      ) : null}

      <PreferenciasNotificacoes preferencias={preferenciasNotificacao} />
      <PreferenciaTraducaoCard />
      <ConfiguracoesGoogle status={status} />
    </main>
  );
}
