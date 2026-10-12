import { redirect, notFound } from "next/navigation";

import { auth } from "@/lib/auth/auth";
import { obterSimulado, obterTaxaAcertoPorModulo, ErroPermissao } from "@/lib/quizzes/service";
import { QuizRunner } from "@/components/quizzes/quiz-runner";
import { corDaTrilha } from "@/components/tracks/track-badge-color";

export default async function SimuladoPage({ params }: { params: Promise<{ quizId: string }> }) {
  const { quizId } = await params;
  const session = await auth();
  if (!session?.user?.id) redirect("/entrar");

  let simulado;
  try {
    simulado = await obterSimulado(session.user.id, quizId);
  } catch (erro) {
    if (erro instanceof ErroPermissao) notFound();
    throw erro;
  }

  const desempenhoPorModulo = simulado.finalizado
    ? await obterTaxaAcertoPorModulo(session.user.id, simulado.trilha.id)
    : [];

  const cor = corDaTrilha(simulado.trilha.color);

  return (
    <main className="mx-auto w-full max-w-2xl flex-1 space-y-6 px-4 py-6 sm:py-10 sm:px-6">
      <div className="flex items-center gap-2.5">
        <span className={`h-3 w-3 shrink-0 rounded-full ${cor.bg}`} aria-hidden="true" />
        <h1 className="break-words text-2xl font-semibold text-fg">{simulado.titulo}</h1>
      </div>

      <QuizRunner simulado={simulado} desempenhoPorModulo={desempenhoPorModulo} />
    </main>
  );
}
