import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, NotebookPen, Plus } from "lucide-react";

import { auth } from "@/lib/auth/auth";
import { obterTrilhaCompleta, ErroPermissao } from "@/lib/tracks/service";
import { listarAnotacoes } from "@/lib/notes/service";
import { EmptyState } from "@/components/ui/empty-state";
import { NoteCard } from "@/components/notes/note-card";
import { buttonClasses } from "@/components/ui/button";

async function buscarTrilha(userId: string, trackId: string) {
  try {
    return await obterTrilhaCompleta(userId, trackId);
  } catch (erro) {
    if (erro instanceof ErroPermissao) return null;
    throw erro;
  }
}

export default async function AnotacoesDaTrilhaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user?.id) redirect("/entrar");

  const [trilha, anotacoes] = await Promise.all([
    buscarTrilha(session.user.id, id),
    listarAnotacoes(session.user.id, { trackId: id }),
  ]);
  if (!trilha) notFound();

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6 sm:py-10 sm:px-6">
      <Link
        href={`/trilhas/${trilha.id}`}
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-fg-muted hover:text-fg"
      >
        <ArrowLeft className="h-4 w-4" /> Voltar para {trilha.title}
      </Link>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-2.5">
          <NotebookPen className="h-6 w-6 text-fg-muted" />
          <h1 className="break-words text-2xl font-semibold text-fg">Anotações de {trilha.title}</h1>
        </div>
        <Link href={`/anotacoes/nova?trackId=${trilha.id}`} className={buttonClasses("primaria", "md")}>
          <Plus className="h-4 w-4" /> Nova anotação
        </Link>
      </div>

      {anotacoes.length === 0 ? (
        <EmptyState
          icone={<NotebookPen />}
          titulo="Nenhuma anotação nesta trilha ainda"
          descricao="Crie uma anotação geral do curso, ou vincule a um tópico específico para encontrá-la ainda mais rápido."
          acao={
            <Link href={`/anotacoes/nova?trackId=${trilha.id}`} className={buttonClasses("primaria", "sm")}>
              <Plus className="h-4 w-4" /> Nova anotação
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {anotacoes.map((anotacao) => (
            <NoteCard key={anotacao.id} anotacao={anotacao} />
          ))}
        </div>
      )}
    </main>
  );
}
