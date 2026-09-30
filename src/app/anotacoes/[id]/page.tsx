import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";

import { auth } from "@/lib/auth/auth";
import { ErroPermissao, listarTrilhasParaVinculo, obterAnotacao } from "@/lib/notes/service";
import { NoteEditor } from "@/components/notes/note-editor";

async function buscarAnotacao(userId: string, noteId: string) {
  try {
    return await obterAnotacao(userId, noteId);
  } catch (erro) {
    if (erro instanceof ErroPermissao) return null;
    throw erro;
  }
}

export default async function AnotacaoPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user?.id) redirect("/entrar");

  const [anotacao, trilhas] = await Promise.all([
    buscarAnotacao(session.user.id, id),
    listarTrilhasParaVinculo(session.user.id),
  ]);

  if (!anotacao) notFound();

  return (
    <main className="mx-auto w-full max-w-3xl flex-1 px-4 py-10 sm:px-6">
      {anotacao.track ? (
        <Link
          href={`/trilhas/${anotacao.track.id}/anotacoes`}
          className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-fg-muted hover:text-fg"
        >
          <ArrowLeft className="h-4 w-4" /> Voltar para as anotações de {anotacao.track.title}
        </Link>
      ) : null}
      <NoteEditor anotacaoInicial={anotacao} trilhas={trilhas} />
    </main>
  );
}
