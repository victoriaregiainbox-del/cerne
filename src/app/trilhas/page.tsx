import { redirect } from "next/navigation";
import Link from "next/link";
import { Layers } from "lucide-react";

import { auth } from "@/lib/auth/auth";
import { listarTrilhas } from "@/lib/tracks/service";
import { TrackCard } from "@/components/tracks/track-card";
import { EmptyState } from "@/components/ui/empty-state";
import { buttonClasses } from "@/components/ui/button";

export const metadata = {
  title: "Minhas trilhas — Cerne",
};

export default async function TrilhasPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/entrar");

  const trilhas = await listarTrilhas(session.user.id);
  const ativas = trilhas.filter((t) => t.status === "ATIVA");
  const arquivadas = trilhas.filter((t) => t.status === "ARQUIVADA");

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 space-y-8 px-4 py-6 sm:py-10 sm:px-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-fg">Minhas trilhas</h1>
          <p className="text-sm text-fg-muted">Cada trilha tem sua própria estrutura e progresso.</p>
        </div>
        <Link href="/trilhas/nova" className={buttonClasses("primaria", "md")}>
          Nova trilha
        </Link>
      </div>

      {trilhas.length === 0 ? (
        <EmptyState
          icone={<Layers />}
          titulo="Nenhuma trilha ainda"
          descricao="Diga o que você quer estudar e o Cerne monta uma estrutura completa para você adotar, editar ou usar como ponto de partida — ou comece do zero, se preferir."
          acao={
            <Link href="/trilhas/nova" className={buttonClasses("primaria", "sm")}>
              Criar minha primeira trilha
            </Link>
          }
        />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {ativas.map((trilha) => (
            <TrackCard
              key={trilha.id}
              id={trilha.id}
              titulo={trilha.title}
              cor={trilha.color}
              progresso={trilha.progresso}
              nivelAtual={trilha.currentLevel}
              status={trilha.status}
            />
          ))}
        </div>
      )}

      {arquivadas.length > 0 ? (
        <details className="space-y-4">
          <summary className="cursor-pointer text-sm font-medium text-fg-muted hover:text-fg">
            Trilhas arquivadas ({arquivadas.length})
          </summary>
          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {arquivadas.map((trilha) => (
              <TrackCard
                key={trilha.id}
                id={trilha.id}
                titulo={trilha.title}
                cor={trilha.color}
                progresso={trilha.progresso}
                nivelAtual={trilha.currentLevel}
                status={trilha.status}
              />
            ))}
          </div>
        </details>
      ) : null}
    </main>
  );
}
