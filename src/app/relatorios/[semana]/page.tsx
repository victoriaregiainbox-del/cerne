import { redirect } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Flame, Gem, ListChecks, Brain, Lightbulb } from "lucide-react";

import { auth } from "@/lib/auth/auth";
import { obterOuGerarRelatorio } from "@/lib/growth/relatorio";
import { Card } from "@/components/ui/card";
import { corDaTrilha } from "@/components/tracks/track-badge-color";
import { PrintReportButton } from "@/components/growth/print-report-button";
import {
  formatarDataPorExtenso,
  formatarHoras,
  formatarPercentual,
  formatarVariacao,
  parseChaveData,
} from "@/lib/growth/format";

export const metadata = {
  title: "Relatório semanal — Cerne",
};

function fimDaSemana(inicio: Date) {
  const fim = new Date(inicio);
  fim.setDate(fim.getDate() + 6);
  return fim;
}

export default async function RelatorioDaSemanaPage({
  params,
}: {
  params: Promise<{ semana: string }>;
}) {
  const { semana } = await params;
  const session = await auth();
  if (!session?.user) redirect("/entrar");

  const { weekStart, data, generatedAt } = await obterOuGerarRelatorio(
    session.user.id,
    parseChaveData(semana)
  );

  const variacaoPositiva = data.variacaoPercentual !== null && data.variacaoPercentual >= 0;
  const totalHorasMaterias = data.horasPorMateria.reduce((soma, m) => soma + m.segundos, 0);
  const totalHorasAtividade = data.distribuicaoAtividade.reduce((soma, a) => soma + a.segundos, 0);

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 space-y-8 px-4 py-6 sm:py-10 sm:px-6 print:max-w-full print:py-6">
      <div className="flex items-start justify-between gap-4 print:hidden">
        <Link
          href="/relatorios"
          className="flex items-center gap-1.5 text-sm font-medium text-fg-muted hover:text-fg"
        >
          <ArrowLeft className="h-4 w-4" />
          Todos os relatórios
        </Link>
        <PrintReportButton />
      </div>

      <div>
        <h1 className="text-2xl font-semibold text-fg">Relatório semanal</h1>
        <p className="text-sm text-fg-muted">
          Semana de {formatarDataPorExtenso(weekStart)} a {formatarDataPorExtenso(fimDaSemana(weekStart))}
        </p>
        <p className="text-xs text-fg-subtle">Gerado em {formatarDataPorExtenso(generatedAt)}</p>
      </div>

      <div className="grid grid-cols-2 gap-4 print:break-inside-avoid sm:grid-cols-4">
        <Card>
          <p className="text-xs text-fg-subtle">Tempo estudado</p>
          <p className="text-xl font-semibold text-fg">{formatarHoras(data.segundosEstudados)}</p>
          <p className={variacaoPositiva ? "text-xs text-success" : "text-xs text-danger"}>
            {formatarVariacao(data.variacaoPercentual)} vs. semana anterior
          </p>
        </Card>
        <Card className="flex flex-col justify-center gap-1">
          <div className="flex items-center gap-1.5 text-xs text-fg-subtle">
            <Gem className="h-3.5 w-3.5" /> Tópicos dominados
          </div>
          <p className="text-xl font-semibold text-fg">{data.topicosDominados}</p>
        </Card>
        <Card className="flex flex-col justify-center gap-1">
          <div className="flex items-center gap-1.5 text-xs text-fg-subtle">
            <ListChecks className="h-3.5 w-3.5" /> Questões respondidas
          </div>
          <p className="text-xl font-semibold text-fg">{data.questoesRespondidas}</p>
          <p className="text-xs text-fg-muted">{formatarPercentual(data.acertoPercentual)} de acerto</p>
        </Card>
        <Card className="flex flex-col justify-center gap-1">
          <div className="flex items-center gap-1.5 text-xs text-fg-subtle">
            <Flame className="h-3.5 w-3.5" /> Sequência
          </div>
          <p className="text-xl font-semibold text-fg">
            {data.streakAtual} {data.streakAtual === 1 ? "dia" : "dias"}
          </p>
          <p className="text-xs text-fg-muted">Recorde: {data.streakRecorde} dias</p>
        </Card>
      </div>

      <Card className="flex items-center gap-3 print:break-inside-avoid">
        <span className="rounded-lg bg-info-soft-bg p-2 text-info-soft-fg">
          <Brain className="h-5 w-5" />
        </span>
        <div>
          <p className="text-xs text-fg-subtle">Taxa de retenção</p>
          <p className="text-lg font-semibold text-fg">{formatarPercentual(data.taxaRetencao)}</p>
        </div>
      </Card>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <Card className="space-y-3 print:break-inside-avoid">
          <p className="text-sm font-semibold text-fg">Horas por matéria</p>
          {data.horasPorMateria.length === 0 ? (
            <p className="text-sm text-fg-muted">Nenhuma sessão de estudo nesta semana.</p>
          ) : (
            <ul className="space-y-2">
              {data.horasPorMateria.map((materia) => {
                const cor = corDaTrilha(materia.cor);
                const percentual =
                  totalHorasMaterias > 0 ? Math.round((materia.segundos / totalHorasMaterias) * 100) : 0;
                return (
                  <li key={materia.trackId} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="flex items-center gap-2 text-fg">
                        <span className={`h-2.5 w-2.5 rounded-full ${cor.bg}`} aria-hidden="true" />
                        {materia.titulo}
                      </span>
                      <span className="text-fg-muted">{formatarHoras(materia.segundos)}</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-bg-subtle">
                      <div className={`h-full rounded-full ${cor.bg}`} style={{ width: `${percentual}%` }} />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <Card className="space-y-3 print:break-inside-avoid">
          <p className="text-sm font-semibold text-fg">Distribuição por atividade</p>
          {data.distribuicaoAtividade.length === 0 ? (
            <p className="text-sm text-fg-muted">Nenhuma atividade registrada nesta semana.</p>
          ) : (
            <ul className="space-y-2">
              {data.distribuicaoAtividade.map((atividade) => {
                const percentual =
                  totalHorasAtividade > 0 ? Math.round((atividade.segundos / totalHorasAtividade) * 100) : 0;
                return (
                  <li key={atividade.tipo} className="space-y-1">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-fg">{atividade.rotulo}</span>
                      <span className="text-fg-muted">{formatarHoras(atividade.segundos)}</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-bg-subtle">
                      <div className="h-full rounded-full bg-primary" style={{ width: `${percentual}%` }} />
                    </div>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>
      </div>

      <div className="space-y-3 print:break-inside-avoid">
        <p className="flex items-center gap-1.5 text-sm font-semibold text-fg">
          <Lightbulb className="h-4 w-4 text-fg-subtle" />
          Sugestões para a próxima semana
        </p>
        <ul className="space-y-2">
          {data.sugestoes.map((sugestao, indice) => (
            <li
              key={indice}
              className="rounded-lg bg-primary-soft-bg px-4 py-3 text-sm text-primary-soft-fg"
            >
              {sugestao}
            </li>
          ))}
        </ul>
      </div>
    </main>
  );
}
