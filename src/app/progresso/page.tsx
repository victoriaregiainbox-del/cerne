import { redirect } from "next/navigation";
import Link from "next/link";
import { FileBarChart } from "lucide-react";

import { auth } from "@/lib/auth/auth";
import {
  previsoesDeConclusao,
  mapaDeCalorAnual,
  horasPorMateria,
  evolucaoDeAcerto,
  curvaDeRetencao,
  distribuicaoPorTipoAtividade,
  comparacaoEntreSemanas,
} from "@/lib/growth/service";
import { listarConquistas, linhaDoTempoDeConquistas } from "@/lib/growth/achievements";
import { PrevisaoConclusaoSection } from "@/components/growth/previsao-conclusao";
import { HeatmapAnual } from "@/components/growth/heatmap";
import {
  HorasPorMateriaChart,
  EvolucaoAcertoChart,
  CurvaRetencaoChart,
  DistribuicaoAtividadeChart,
  ComparacaoSemanasChart,
} from "@/components/growth/charts";
import { AchievementsSection } from "@/components/growth/achievements-section";

export const metadata = {
  title: "Progresso — Cerne",
};

export default async function ProgressoPage() {
  const session = await auth();
  if (!session?.user) redirect("/entrar");

  const userId = session.user.id;

  const [
    previsoes,
    mapaDeCalor,
    horasMateria,
    evolucaoAcerto,
    curvaRetencao,
    distribuicaoAtividade,
    comparacaoSemanas,
    conquistas,
    linhaDoTempo,
  ] = await Promise.all([
    previsoesDeConclusao(userId),
    mapaDeCalorAnual(userId),
    horasPorMateria(userId),
    evolucaoDeAcerto(userId),
    curvaDeRetencao(userId),
    distribuicaoPorTipoAtividade(userId),
    comparacaoEntreSemanas(userId),
    listarConquistas(userId),
    linhaDoTempoDeConquistas(userId),
  ]);

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 space-y-10 px-4 py-6 sm:py-10 sm:px-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-fg">Seu crescimento</h1>
          <p className="text-sm text-fg-muted">
            Previsões, hábitos de estudo e conquistas construídas ao longo do tempo.
          </p>
        </div>
        <Link
          href="/relatorios"
          className="flex items-center gap-1.5 text-sm font-medium text-fg-muted hover:text-fg hover:underline"
        >
          <FileBarChart className="h-4 w-4" />
          Ver relatórios semanais
        </Link>
      </div>

      <PrevisaoConclusaoSection previsoes={previsoes} />

      <HeatmapAnual dados={mapaDeCalor} />

      <div className="space-y-4">
        <h2 className="text-lg font-semibold text-fg">Gráficos</h2>
        <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
          <HorasPorMateriaChart dados={horasMateria} />
          <DistribuicaoAtividadeChart dados={distribuicaoAtividade} />
          <EvolucaoAcertoChart dados={evolucaoAcerto} />
          <CurvaRetencaoChart dados={curvaRetencao} />
          <div className="lg:col-span-2">
            <ComparacaoSemanasChart dados={comparacaoSemanas} />
          </div>
        </div>
      </div>

      <AchievementsSection conquistas={conquistas} linhaDoTempo={linhaDoTempo} />
    </main>
  );
}
