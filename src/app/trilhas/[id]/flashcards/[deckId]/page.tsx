import { redirect, notFound } from "next/navigation";

import { auth } from "@/lib/auth/auth";
import { listarFlashcardsDoBaralho, ErroPermissao } from "@/lib/flashcards/service";
import { NovoFlashcardForm } from "@/components/flashcards/novo-flashcard-form";
import { FlashcardListaItem } from "@/components/flashcards/flashcard-lista-item";
import { EmptyState } from "@/components/ui/empty-state";
import { Layers } from "lucide-react";

export default async function BaralhoPage({
  params,
}: {
  params: Promise<{ id: string; deckId: string }>;
}) {
  const { id, deckId } = await params;
  const session = await auth();
  if (!session?.user?.id) redirect("/entrar");

  let flashcards;
  try {
    flashcards = await listarFlashcardsDoBaralho(session.user.id, deckId);
  } catch (erro) {
    if (erro instanceof ErroPermissao) notFound();
    throw erro;
  }

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 space-y-6 px-4 py-6 sm:py-10 sm:px-6">
      <h1 className="text-2xl font-semibold text-fg">Flashcards do baralho</h1>

      <NovoFlashcardForm trackId={id} deckId={deckId} />

      {flashcards.length === 0 ? (
        <EmptyState
          icone={<Layers />}
          titulo="Nenhum flashcard ainda"
          descricao="Adicione o primeiro cartão acima."
        />
      ) : (
        <div className="space-y-2">
          {flashcards.map((flashcard) => (
            <FlashcardListaItem key={flashcard.id} trackId={id} deckId={deckId} flashcard={flashcard} />
          ))}
        </div>
      )}
    </main>
  );
}
