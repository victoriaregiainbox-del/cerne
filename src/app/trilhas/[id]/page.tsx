import { redirect, notFound } from "next/navigation";

import { auth } from "@/lib/auth/auth";
import { obterTrilhaCompleta, ErroPermissao } from "@/lib/tracks/service";
import { obterStatusIntegracao } from "@/lib/google/service";
import { TrackTree } from "@/components/tracks/track-tree";


async function buscarTrilha(userId: string, trackId: string) {
  try {
    return await obterTrilhaCompleta(userId, trackId);
  } catch (erro) {
    if (erro instanceof ErroPermissao) return null;
    throw erro;
  }
}

export default async function TrilhaPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ foco?: string }>;
}) {
  const { id } = await params;
  const { foco } = await searchParams;
  const session = await auth();
  if (!session?.user?.id) redirect("/entrar");

  const [trilha, statusGoogle] = await Promise.all([
    buscarTrilha(session.user.id, id),
    obterStatusIntegracao(session.user.id),
  ]);
  if (!trilha) notFound();

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6 sm:py-10 sm:px-6">
      <TrackTree trilha={trilha} focoId={foco} driveDisponivel={statusGoogle.driveEnabled} />
    </main>
  );
}
