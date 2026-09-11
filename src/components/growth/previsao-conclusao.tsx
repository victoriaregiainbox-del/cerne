import { CalendarClock, TriangleAlert } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { EmptyState } from "@/components/ui/empty-state";
import { corDaTrilha } from "@/components/tracks/track-badge-color";
import { formatarDataPorExtenso } from "@/lib/growth/format";

interface Previsao {
  trackId: string;
  titulo: string;
  cor: string;
  examDate: Date | null;
  totalTopicos: number;
  topicosConcluidos: number;
  topicosRestantes: number;
  ritmoPorSemana: number;
  semanasRestantes: number | null;
  dataPrevista: Date | null;
}

function CardPrevisao({ previsao }: { previsao: Previsao }) {
  const corTrilha = corDaTrilha(previsao.cor);
  const percentual =
    previsao.totalTopicos > 0 ? Math.round((previsao.topicosConcluidos / previsao.totalTopicos) * 100) : 0;
  const previsaoAtrasada =
    previsao.dataPrevista && previsao.examDate ? previsao.dataPrevista > previsao.examDate : false;

  return (
    <Card className="space-y-3">
      <div className="flex items-center gap-2.5">
        <span className={`h-3 w-3 shrink-0 rounded-full ${corTrilha.bg}`} aria-hidden="true" />
        <h3 className="font-semibold text-fg">{previsao.titulo}</h3>
      </div>

      {previsao.totalTopicos === 0 ? (
        <p className="text-sm text-fg-muted">Esta trilha ainda não tem tópicos cadastrados.</p>
      ) : (
        <>
          <div className="space-y-1.5">
            <Progress valor={percentual} rotulo={`Progresso de ${previsao.titulo}`} />
            <div className="flex items-center justify-between text-xs text-fg-subtle">
              <span>
                {previsao.topicosConcluidos} de {previsao.totalTopicos} tópicos
              </span>
              <span>{percentual}%</span>
            </div>
          </div>

          <p className="text-sm text-fg-muted">
            {previsao.ritmoPorSemana > 0
              ? `Ritmo atual: ${
                  previsao.ritmoPorSemana >= 1
                    ? previsao.ritmoPorSemana.toFixed(1)
                    : previsao.ritmoPorSemana.toFixed(2)
                } ${previsao.ritmoPorSemana === 1 ? "tópico" : "tópicos"} por semana`
              : "Nenhum tópico concluído recentemente — ainda sem ritmo definido."}
          </p>

          <div className="flex items-center gap-1.5 text-sm text-fg">
            <CalendarClock className="h-4 w-4 text-fg-subtle" />
            {previsao.dataPrevista ? (
              <span>Previsão de conclusão: {formatarDataPorExtenso(previsao.dataPrevista)}</span>
            ) : (
              <span className="text-fg-muted">Sem dados suficientes ainda para prever a conclusão.</span>
            )}
          </div>

          {previsao.examDate ? (
            <p className="text-xs text-fg-subtle">Data da prova: {formatarDataPorExtenso(previsao.examDate)}</p>
          ) : null}

          {previsaoAtrasada ? (
            <div className="flex items-start gap-1.5 rounded-lg bg-warning-soft-bg px-3 py-2 text-xs text-warning-soft-fg">
              <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
              <span>No ritmo atual, a conclusão prevista fica depois da data da prova.</span>
            </div>
          ) : null}
        </>
      )}
    </Card>
  );
}

export function PrevisaoConclusaoSection({ previsoes }: { previsoes: Previsao[] }) {
  return (
    <div className="space-y-4">
      <h2 className="text-lg font-semibold text-fg">Previsão de conclusão</h2>
      {previsoes.length === 0 ? (
        <EmptyState
          icone={<CalendarClock />}
          titulo="Nenhuma trilha ativa"
          descricao="Crie ou reative uma trilha para acompanhar a previsão de conclusão aqui."
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {previsoes.map((previsao) => (
            <CardPrevisao key={previsao.trackId} previsao={previsao} />
          ))}
        </div>
      )}
    </div>
  );
}
