import { redirect } from "next/navigation";

import { auth } from "@/lib/auth/auth";
import { listarTrilhasParaVinculo } from "@/lib/notes/service";
import { NoteEditor } from "@/components/notes/note-editor";

export default async function NovaAnotacaoPage({
  searchParams,
}: {
  searchParams: Promise<{ topicId?: string; trackId?: string; moduleId?: string }>;
}) {
  const session = await auth();
  if (!session?.user?.id) redirect("/entrar");

  const { topicId, trackId, moduleId } = await searchParams;
  const trilhas = await listarTrilhasParaVinculo(session.user.id);

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-6 sm:py-10 sm:px-6">
      <h1 className="mb-6 text-2xl font-semibold text-fg">Nova anotação</h1>
      <NoteEditor trilhas={trilhas} topicIdInicial={topicId} trackIdInicial={trackId} moduleIdInicial={moduleId} />
    </main>
  );
}
