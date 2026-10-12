import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { Layers } from "lucide-react";

import { auth } from "@/lib/auth/auth";
import { listarBaralhosDaTrilha, ErroPermissao } from "@/lib/flashcards/service";
import { obterTrilhaCompleta } from "@/lib/tracks/service";
import { EmptyState } from "@/components/ui/empty-state";
import { NovoBaralhoBotao } from "@/components/flashcards/novo-baralho-botao";
import { corDaTrilha } from "@/components/tracks/track-badge-color";

export default async function FlashcardsDaTrilhaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user?.id) redirect("/entrar");

  let trilha;
  let baralhos;
  try {
    [trilha, baralhos] = await Promise.all([
      obterTrilhaCompleta(session.user.id, id),
      listarBaralhosDaTrilha(session.user.id, id),
    ]);
  } catch (erro) {
    if (erro instanceof ErroPermissao) notFound();
    throw erro;
  }

  const cor = corDaTrilha(trilha.color);

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 space-y-6 px-4 py-6 sm:py-10 sm:px-6">
      <div className="flex items-center gap-2.5">
        <span className={`h-3 w-3 shrink-0 rounded-full ${cor.bg}`} aria-hidden="true" />
        <h1 className="break-words text-2xl font-semibold text-fg">Flashcards — {trilha.title}</h1>
      </div>

      {baralhos.length === 0 ? (
        <EmptyState
          icone={<Layers />}
          titulo="Nenhum baralho ainda"
          descricao="Crie um baralho para começar a guardar flashcards desta trilha."
          acao={<NovoBaralhoBotao trackId={id} modulos={trilha.axes.flatMap((e) => e.modules)} />}
        />
      ) : (
        <div className="space-y-3">
          {baralhos.map((baralho) => (
            <Link
              key={baralho.id}
              href={`/trilhas/${id}/flashcards/${baralho.id}`}
              className="flex items-center justify-between rounded-xl border border-border bg-surface p-4 shadow-sm hover:bg-surface-hover"
            >
              <div>
                <p className="font-medium text-fg">{baralho.titulo}</p>
                <p className="text-xs text-fg-subtle">
                  {baralho.moduloTitulo ? `${baralho.moduloTitulo} · ` : ""}
                  {baralho.totalCartoes} cartões
                  {baralho.retencao !== null ? ` · ${baralho.retencao}% de retenção` : ""}
                </p>
              </div>
            </Link>
          ))}
          <NovoBaralhoBotao trackId={id} modulos={trilha.axes.flatMap((e) => e.modules)} />
        </div>
      )}
    </main>
  );
}
