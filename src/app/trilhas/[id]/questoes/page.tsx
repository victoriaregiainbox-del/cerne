import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { Plus, HelpCircle } from "lucide-react";

import { auth } from "@/lib/auth/auth";
import { obterTrilhaCompleta, ErroPermissao } from "@/lib/tracks/service";
import { listarQuestoesDaTrilha, obterCadernoDeErros, contarAnotacoesParaQuestoes } from "@/lib/quizzes/service";
import { EmptyState } from "@/components/ui/empty-state";
import { buttonClasses } from "@/components/ui/button";
import { QuestaoFormDialog } from "@/components/quizzes/questao-form-dialog";
import { QuestaoListaItem } from "@/components/quizzes/questao-lista-item";
import { GerarQuestoesIaBotao } from "@/components/quizzes/gerar-questoes-ia-botao";
import { GerarQuestoesAnotacoesDialog } from "@/components/quizzes/gerar-questoes-anotacoes-dialog";
import { corDaTrilha } from "@/components/tracks/track-badge-color";

// A geração por IA (a partir das anotações ou do módulo) roda numa server
// action desta página e pode levar de 30s a 1 min; sem isso valeria o limite
// padrão da hospedagem, mais curto.
export const maxDuration = 120;

export default async function QuestoesDaTrilhaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user?.id) redirect("/entrar");

  let trilha;
  let questoes;
  let cadernoDeErros;
  let anotacoes;
  try {
    [trilha, questoes, cadernoDeErros, anotacoes] = await Promise.all([
      obterTrilhaCompleta(session.user.id, id),
      listarQuestoesDaTrilha(session.user.id, id),
      obterCadernoDeErros(session.user.id, id),
      contarAnotacoesParaQuestoes(session.user.id, id),
    ]);
  } catch (erro) {
    if (erro instanceof ErroPermissao) notFound();
    throw erro;
  }

  const modulos = trilha.axes.flatMap((eixo) => eixo.modules);
  const cor = corDaTrilha(trilha.color);

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 space-y-6 px-4 py-6 sm:py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className={`h-3 w-3 shrink-0 rounded-full ${cor.bg}`} aria-hidden="true" />
          <h1 className="break-words text-2xl font-semibold text-fg">Questões — {trilha.title}</h1>
        </div>
        <Link href={`/trilhas/${id}/simulados`} className={buttonClasses("secundaria", "sm")}>
          Simulados
        </Link>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        <QuestaoFormDialog
          trackId={id}
          modulos={modulos}
          trigger={
            <button type="button" className={buttonClasses("primaria", "md")}>
              <Plus className="h-4 w-4" /> Nova questão
            </button>
          }
        />
        <GerarQuestoesAnotacoesDialog
          trackId={id}
          modulos={modulos}
          totalAnotacoes={anotacoes.total}
          anotacoesPorModulo={anotacoes.porModulo}
        />
        <GerarQuestoesIaBotao trackId={id} modulos={modulos} />
      </div>

      {cadernoDeErros.length > 0 ? (
        <Link
          href={`/trilhas/${id}/simulados`}
          className="block rounded-lg border border-warning-soft-bg bg-warning-soft-bg px-4 py-3 text-sm text-warning-soft-fg hover:opacity-90"
        >
          Você já errou {cadernoDeErros.length}{" "}
          {cadernoDeErros.length === 1 ? "questão" : "questões"} nesta trilha — veja o caderno de
          erros na tela de simulados.
        </Link>
      ) : null}

      {questoes.length === 0 ? (
        <EmptyState
          icone={<HelpCircle />}
          titulo="Nenhuma questão ainda"
          descricao="Crie manualmente ou gere questões automaticamente com base nas suas anotações."
        />
      ) : (
        <div className="space-y-2">
          {questoes.map((questao) => (
            <QuestaoListaItem key={questao.id} trackId={id} modulos={modulos} questao={questao} />
          ))}
        </div>
      )}
    </main>
  );
}
