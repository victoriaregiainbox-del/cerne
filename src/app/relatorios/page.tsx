import { redirect } from "next/navigation";
import Link from "next/link";
import { ChevronRight, FileClock } from "lucide-react";

import { auth } from "@/lib/auth/auth";
import { obterOuGerarRelatorio, listarRelatoriosDisponiveis } from "@/lib/growth/relatorio";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import {
  chaveDeSemanaLocal,
  formatarDataPorExtenso,
  formatarHoras,
  formatarVariacao,
} from "@/lib/growth/format";

export const metadata = {
  title: "Relatórios semanais — Cerne",
};

export default async function RelatoriosPage() {
  const session = await auth();
  if (!session?.user) redirect("/entrar");

  const userId = session.user.id;
  const hoje = new Date();

  const [semanaAtual, disponiveis] = await Promise.all([
    obterOuGerarRelatorio(userId, hoje),
    listarRelatoriosDisponiveis(userId),
  ]);

  const chaveAtual = chaveDeSemanaLocal(semanaAtual.weekStart);
  const semanasAnteriores = disponiveis.filter(
    (relatorio) => chaveDeSemanaLocal(relatorio.weekStart) !== chaveAtual
  );

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 space-y-8 px-4 py-6 sm:py-10 sm:px-6">
      <div>
        <h1 className="text-2xl font-semibold text-fg">Relatórios semanais</h1>
        <p className="text-sm text-fg-muted">
          Um resumo do seu estudo, semana a semana, com sugestões personalizadas.
        </p>
      </div>

      <Link href={`/relatorios/${chaveAtual}`} className="block">
        <Card className="space-y-3 transition-colors hover:bg-surface-hover">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-fg-muted">Esta semana</p>
            <ChevronRight className="h-4 w-4 text-fg-subtle" />
          </div>
          <div className="flex flex-wrap items-baseline gap-x-6 gap-y-1">
            <p className="text-2xl font-semibold text-fg">
              {formatarHoras(semanaAtual.data.segundosEstudados)}
            </p>
            <p className="text-sm text-fg-muted">
              {formatarVariacao(semanaAtual.data.variacaoPercentual)} em relação à semana passada
            </p>
          </div>
        </Card>
      </Link>

      <div className="space-y-3">
        <h2 className="text-sm font-medium text-fg-muted">Semanas anteriores</h2>
        {semanasAnteriores.length === 0 ? (
          <EmptyState
            icone={<FileClock />}
            titulo="Ainda sem relatórios anteriores"
            descricao="Volte depois que a semana atual terminar para ver o histórico de relatórios aqui."
          />
        ) : (
          <div className="space-y-2">
            {semanasAnteriores.map((relatorio) => {
              const chave = chaveDeSemanaLocal(relatorio.weekStart);
              return (
                <Link key={chave} href={`/relatorios/${chave}`} className="block">
                  <Card className="flex items-center justify-between py-3 transition-colors hover:bg-surface-hover">
                    <span className="text-sm font-medium text-fg">
                      Semana de {formatarDataPorExtenso(relatorio.weekStart)}
                    </span>
                    <ChevronRight className="h-4 w-4 text-fg-subtle" />
                  </Card>
                </Link>
              );
            })}
          </div>
        )}
      </div>
    </main>
  );
}
