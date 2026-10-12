import Link from "next/link";
import { redirect } from "next/navigation";
import { CalendarClock, CheckCircle2, Circle, Clock } from "lucide-react";

import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/prisma";
import { obterLinhaDoTempo } from "@/lib/planning/timeline";
import { cn } from "@/lib/cn";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { buttonClasses } from "@/components/ui/button";
import { corDaTrilha } from "@/components/tracks/track-badge-color";

export const metadata = {
  title: "Linha do tempo — Cerne",
};

function formatarMinutos(minutos: number): string {
  const horas = Math.floor(minutos / 60);
  const restante = minutos % 60;
  if (horas === 0) return `${restante} min`;
  return restante === 0 ? `${horas} h` : `${horas} h ${restante} min`;
}

export default async function LinhaDoTempoPage({
  searchParams,
}: {
  searchParams: Promise<{ trilha?: string }>;
}) {
  const { trilha: trackId } = await searchParams;
  const session = await auth();
  if (!session?.user?.id) redirect("/entrar");

  const [resumo, trilhasAtivas] = await Promise.all([
    obterLinhaDoTempo(session.user.id, trackId),
    prisma.track.findMany({
      where: { userId: session.user.id, status: "ATIVA" },
      orderBy: { createdAt: "asc" },
      select: { id: true, title: true, color: true },
    }),
  ]);

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 space-y-6 px-4 py-6 sm:py-8 sm:px-6">
      <div>
        <h1 className="text-2xl font-semibold text-fg">Linha do tempo</h1>
        <p className="text-sm text-fg-muted">O que falta até a data-alvo, semana a semana.</p>
      </div>

      {trilhasAtivas.length > 1 ? (
        <div className="flex flex-wrap gap-2">
          {trilhasAtivas.map((trilha) => {
            const cor = corDaTrilha(trilha.color);
            const ativa = resumo?.trilha.id === trilha.id;
            return (
              <Link
                key={trilha.id}
                href={`/calendario/linha-do-tempo?trilha=${trilha.id}`}
                className={cn(
                  "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors",
                  ativa ? cor.chip : "bg-bg-subtle text-fg-muted hover:text-fg"
                )}
              >
                <span className={cn("h-2 w-2 rounded-full", cor.bg)} />
                {trilha.title}
              </Link>
            );
          })}
        </div>
      ) : null}

      {!resumo ? (
        <EmptyState
          icone={<CalendarClock />}
          titulo="Nenhuma trilha ativa"
          descricao="Crie ou reative uma trilha para acompanhar a linha do tempo dela."
          acao={
            <Link href="/trilhas" className={buttonClasses("primaria", "sm")}>
              Ver trilhas
            </Link>
          }
        />
      ) : (
        <div className="space-y-6">
          <Card className="space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <p className="font-medium text-fg">{resumo.trilha.title}</p>
                <p className="text-sm text-fg-muted">
                  {resumo.trilha.examDate
                    ? `Data-alvo: ${new Date(resumo.trilha.examDate).toLocaleDateString("pt-BR", { day: "2-digit", month: "long", year: "numeric" })}`
                    : "Sem data-alvo definida para esta trilha."}
                </p>
              </div>
              {resumo.diasRestantes !== null ? (
                <Badge tom={resumo.diasRestantes < 0 ? "neutro" : resumo.noRitmo ? "sucesso" : "aviso"}>
                  {resumo.diasRestantes < 0
                    ? "Data-alvo já passou"
                    : `${resumo.diasRestantes} ${resumo.diasRestantes === 1 ? "dia restante" : "dias restantes"}`}
                </Badge>
              ) : null}
            </div>

            <div className="flex flex-wrap gap-4 text-sm text-fg-muted">
              <span className="flex items-center gap-1.5">
                <Circle className="h-3.5 w-3.5" /> {resumo.blocosPendentes} pendentes
              </span>
              {resumo.blocosAtrasados > 0 ? (
                <span className="flex items-center gap-1.5 text-warning">
                  <Clock className="h-3.5 w-3.5" /> {resumo.blocosAtrasados} atrasados
                </span>
              ) : null}
              <span className="flex items-center gap-1.5">
                <Clock className="h-3.5 w-3.5" /> ~{formatarMinutos(resumo.minutosRestantesEstimados)} restantes
              </span>
            </div>

            {resumo.trilha.examDate && resumo.diasRestantes !== null && resumo.diasRestantes >= 0 ? (
              <p className={cn("text-sm", resumo.noRitmo ? "text-success" : "text-warning-soft-fg")}>
                {resumo.noRitmo
                  ? "No ritmo certo para chegar na data-alvo."
                  : "No ritmo atual, o cronograma passa da data-alvo — sem problema, dá pra replanejar a qualquer momento no calendário."}
              </p>
            ) : null}
          </Card>

          {resumo.semanas.length === 0 ? (
            <EmptyState
              icone={<CalendarClock />}
              titulo="Nenhum bloco agendado ainda"
              descricao="Gere um cronograma no calendário para ver a linha do tempo desta trilha."
              acao={
                <Link href={`/calendario?trilha=${resumo.trilha.id}`} className={buttonClasses("primaria", "sm")}>
                  Ir para o calendário
                </Link>
              }
            />
          ) : (
            <ol className="space-y-5">
              {resumo.semanas.map((semana) => (
                <li key={semana.inicioDaSemana.toISOString()}>
                  <p className="mb-2 text-xs font-medium uppercase tracking-wide text-fg-subtle">
                    Semana de {semana.inicioDaSemana.toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })}
                  </p>
                  <div className="space-y-1.5 border-l-2 border-border pl-4">
                    {semana.itens.map((item) => {
                      const atrasado = !item.concluido && new Date(item.end).getTime() < Date.now();
                      return (
                        <div key={item.id} className="flex items-center gap-2 text-sm">
                          {item.concluido ? (
                            <CheckCircle2 className="h-4 w-4 shrink-0 text-success" />
                          ) : (
                            <Circle className={cn("h-4 w-4 shrink-0", atrasado ? "text-warning" : "text-fg-subtle")} />
                          )}
                          <span className={cn("flex-1", item.concluido && "text-fg-muted line-through")}>
                            {item.title}
                          </span>
                          <span className="shrink-0 text-xs text-fg-subtle">
                            {new Date(item.start).toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit" })}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </li>
              ))}
            </ol>
          )}
        </div>
      )}
    </main>
  );
}
