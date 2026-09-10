import { redirect, notFound } from "next/navigation";

import { auth } from "@/lib/auth/auth";
import { obterTrilhaCompleta, ErroPermissao } from "@/lib/tracks/service";
import { TrackTree } from "@/components/tracks/track-tree";

async function buscarTrilha(userId: string, trackId: string) {
  try {
    return await obterTrilhaCompleta(userId, trackId);
  } catch (erro) {
    if (erro instanceof ErroPermissao) return null;
    throw erro;
  }
}

export default async function TrilhaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user?.id) redirect("/entrar");

  const trilha = await buscarTrilha(session.user.id, id);
  if (!trilha) notFound();

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-10 sm:px-6">
      <TrackTree trilha={trilha} />
    </main>
  );
}
