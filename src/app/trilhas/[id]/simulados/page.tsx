import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ClipboardList } from "lucide-react";

import { auth } from "@/lib/auth/auth";
import { obterTrilhaCompleta, ErroPermissao } from "@/lib/tracks/service";
import { listarSimuladosDaTrilha, obterCadernoDeErros } from "@/lib/quizzes/service";
import { EmptyState } from "@/components/ui/empty-state";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { NovoSimuladoForm } from "@/components/quizzes/novo-simulado-form";
import { RefazerErrosBotao } from "@/components/quizzes/refazer-erros-botao";
import { corDaTrilha } from "@/components/tracks/track-badge-color";

export default async function SimuladosDaTrilhaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user?.id) redirect("/entrar");

  let trilha;
  let simulados;
  let cadernoDeErros;
  try {
    [trilha, simulados, cadernoDeErros] = await Promise.all([
      obterTrilhaCompleta(session.user.id, id),
      listarSimuladosDaTrilha(session.user.id, id),
      obterCadernoDeErros(session.user.id, id),
    ]);
  } catch (erro) {
    if (erro instanceof ErroPermissao) notFound();
    throw erro;
  }

  const modulos = trilha.axes.flatMap((eixo) => eixo.modules);
  const cor = corDaTrilha(trilha.color);

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 space-y-6 px-4 py-6 sm:py-10 sm:px-6">
      <div className="flex items-center gap-2.5">
        <span className={`h-3 w-3 shrink-0 rounded-full ${cor.bg}`} aria-hidden="true" />
        <h1 className="break-words text-2xl font-semibold text-fg">Simulados — {trilha.title}</h1>
      </div>

      <NovoSimuladoForm trackId={id} modulos={modulos} />

      {cadernoDeErros.length > 0 ? (
        <Card className="space-y-2">
          <p className="text-sm font-medium text-fg">
            Caderno de erros — {cadernoDeErros.length}{" "}
            {cadernoDeErros.length === 1 ? "questão" : "questões"}
          </p>
          <p className="text-sm text-fg-muted">
            Questões que você já errou pelo menos uma vez em algum simulado desta trilha.
          </p>
          <RefazerErrosBotao trackId={id} />
        </Card>
      ) : null}

      {simulados.length === 0 ? (
        <EmptyState
          icone={<ClipboardList />}
          titulo="Nenhum simulado ainda"
          descricao="Configure um simulado acima para testar o que você já estudou nesta trilha."
        />
      ) : (
        <div className="space-y-2">
          {simulados.map((simulado) => (
            <Link
              key={simulado.id}
              href={`/simulados/${simulado.id}`}
              className="flex items-center justify-between rounded-lg border border-border bg-surface p-4 hover:bg-surface-hover"
            >
              <div>
                <p className="font-medium text-fg">{simulado.title}</p>
                <p className="text-xs text-fg-subtle">{simulado.questions.length} questões</p>
              </div>
              {simulado.finishedAt ? (
                <Badge tom={simulado.scorePercent && simulado.scorePercent >= 70 ? "sucesso" : "aviso"}>
                  {simulado.scorePercent}% de acerto
                </Badge>
              ) : (
                <Badge tom="info">Em andamento</Badge>
              )}
            </Link>
          ))}
        </div>
      )}
    </main>
  );
}
