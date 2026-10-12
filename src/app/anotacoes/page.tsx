import Link from "next/link";
import { redirect } from "next/navigation";
import { NotebookPen, Plus } from "lucide-react";

import { auth } from "@/lib/auth/auth";
import { listarAnotacoes, listarTagsUsadas, listarTrilhasParaVinculo } from "@/lib/notes/service";
import { NotesFilterBar } from "@/components/notes/notes-filter-bar";
import { NoteCard } from "@/components/notes/note-card";
import { EmptyState } from "@/components/ui/empty-state";
import { buttonClasses } from "@/components/ui/button";

export default async function AnotacoesPage({
  searchParams,
}: {
  searchParams: Promise<{ trilha?: string; topico?: string; tag?: string; busca?: string }>;
}) {
  const session = await auth();
  if (!session?.user?.id) redirect("/entrar");
  const userId = session.user.id;

  const params = await searchParams;
  const temFiltro = Boolean(params.trilha || params.topico || params.tag || params.busca);

  const [anotacoes, trilhas, tags] = await Promise.all([
    listarAnotacoes(userId, {
      trackId: params.trilha,
      topicId: params.topico,
      tag: params.tag,
      busca: params.busca,
    }),
    listarTrilhasParaVinculo(userId),
    listarTagsUsadas(userId),
  ]);

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6 sm:py-10 sm:px-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-fg">Anotações</h1>
          <p className="mt-1 text-sm text-fg-muted">Suas anotações de estudo, com ou sem tópico vinculado.</p>
        </div>
        <Link href="/anotacoes/nova" className={buttonClasses("primaria", "md")}>
          <Plus className="h-4 w-4" /> Nova anotação
        </Link>
      </div>

      <div className="mt-6">
        <NotesFilterBar trilhas={trilhas} tags={tags} />
      </div>

      <div className="mt-6">
        {anotacoes.length === 0 ? (
          <EmptyState
            icone={<NotebookPen />}
            titulo={temFiltro ? "Nenhuma anotação encontrada" : "Você ainda não tem anotações"}
            descricao={
              temFiltro
                ? "Ajuste ou limpe os filtros para ver outras anotações."
                : "Crie sua primeira anotação para guardar resumos, dúvidas e ideias enquanto estuda."
            }
            acao={
              temFiltro ? undefined : (
                <Link href="/anotacoes/nova" className={buttonClasses("primaria", "sm")}>
                  <Plus className="h-4 w-4" /> Nova anotação
                </Link>
              )
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {anotacoes.map((anotacao) => (
              <NoteCard key={anotacao.id} anotacao={anotacao} />
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
