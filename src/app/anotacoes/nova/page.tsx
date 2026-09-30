import Link from "next/link";
import { redirect } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { auth } from "@/lib/auth/auth";
import { listarTrilhasParaVinculo } from "@/lib/notes/service";
import { NoteEditor } from "@/components/notes/note-editor";

export default async function NovaAnotacaoPage({
  searchParams,
}: {
  searchParams: Promise<{ topicId?: string; trackId?: string }>;
}) {
  const session = await auth();
  if (!session?.user?.id) redirect("/entrar");

  const { topicId, trackId } = await searchParams;
  const trilhas = await listarTrilhasParaVinculo(session.user.id);
  const trilhaDeOrigem = trackId ? trilhas.find((trilha) => trilha.id === trackId) : undefined;

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6">
      {trilhaDeOrigem ? (
        <Link
          href={`/trilhas/${trilhaDeOrigem.id}/anotacoes`}
          className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-fg-muted hover:text-fg"
        >
          <ArrowLeft className="h-4 w-4" /> Voltar para as anotações de {trilhaDeOrigem.title}
        </Link>
      ) : null}
      <h1 className="mb-6 text-2xl font-semibold text-fg">Nova anotação</h1>
      <NoteEditor trilhas={trilhas} topicIdInicial={topicId} trackIdInicial={trackId} />
    </main>
  );
}
