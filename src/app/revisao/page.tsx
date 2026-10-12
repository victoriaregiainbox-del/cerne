import { redirect } from "next/navigation";

import { auth } from "@/lib/auth/auth";
import { listarFilaDeRevisao, previsaoDeCarga } from "@/lib/srs/service";
import { ReviewQueue } from "@/components/srs/review-queue";
import { LoadForecast } from "@/components/srs/load-forecast";

export const metadata = {
  title: "Revisão — Cerne",
};

export default async function RevisaoPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/entrar");

  const [fila, previsao] = await Promise.all([
    listarFilaDeRevisao(session.user.id),
    previsaoDeCarga(session.user.id, 7),
  ]);

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 space-y-8 px-4 py-6 sm:py-10 sm:px-6">
      <div>
        <h1 className="text-2xl font-semibold text-fg">Revisão de hoje</h1>
        <p className="text-sm text-fg-muted">
          {fila.length === 0
            ? "Nenhuma revisão pendente agora."
            : `${fila.length} ${fila.length === 1 ? "cartão pendente" : "cartões pendentes"}.`}
        </p>
      </div>

      <ReviewQueue filaInicial={fila} />

      <LoadForecast previsao={previsao} />
    </main>
  );
}
