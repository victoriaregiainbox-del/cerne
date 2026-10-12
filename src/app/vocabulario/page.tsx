import { redirect } from "next/navigation";
import { BookMarked } from "lucide-react";

import { auth } from "@/lib/auth/auth";
import { listarVocabulario } from "@/lib/vocabulary/service";
import { EmptyState } from "@/components/ui/empty-state";
import { VocabularioLista } from "@/components/translation/vocabulario-lista";

export const metadata = {
  title: "Meu vocabulário — Cerne",
};

export default async function VocabularioPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/entrar");

  const entradas = await listarVocabulario(session.user.id);

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 px-4 py-6 sm:py-10 sm:px-6">
      <div>
        <h1 className="text-2xl font-semibold text-fg">Meu vocabulário</h1>
        <p className="mt-1 text-sm text-fg-muted">
          Palavras em inglês que você salvou pelo balão de tradução, para revisar quando quiser.
        </p>
      </div>

      <div className="mt-6">
        {entradas.length === 0 ? (
          <EmptyState
            icone={<BookMarked />}
            titulo="Nenhuma palavra salva ainda"
            descricao='Ao traduzir uma palavra numa anotação, use o botão "Salvar palavra" no balão para guardá-la aqui.'
          />
        ) : (
          <VocabularioLista entradas={entradas} />
        )}
      </div>
    </main>
  );
}
