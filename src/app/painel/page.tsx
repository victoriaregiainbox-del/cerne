import { redirect } from "next/navigation";
import Link from "next/link";
import { Layers } from "lucide-react";

import { auth } from "@/lib/auth/auth";
import { LogoutAllButton } from "@/components/auth/logout-all-button";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { buttonClasses } from "@/components/ui/button";
import { TrackCard } from "@/components/tracks/track-card";
import { listarTrilhas } from "@/lib/tracks/service";
import { resumoDeEstudo } from "@/lib/tracks/sessions";

function formatarHoras(segundos: number) {
  const horas = Math.floor(segundos / 3600);
  const minutos = Math.round((segundos % 3600) / 60);
  if (horas === 0) return `${minutos} min`;
  return `${horas}h ${minutos}min`;
}

export default async function PainelPage() {
  const session = await auth();
  if (!session?.user) redirect("/entrar");

  const [trilhas, resumo] = await Promise.all([
    listarTrilhas(session.user.id),
    resumoDeEstudo(session.user.id),
  ]);
  const trilhasAtivas = trilhas.filter((t) => t.status === "ATIVA");

  return (
    <main className="mx-auto w-full max-w-5xl flex-1 space-y-8 px-4 py-10 sm:px-6">
      <div>
        <h1 className="text-2xl font-semibold text-fg">
          Olá, {session.user.name ?? session.user.email}
        </h1>
        <p className="text-sm text-fg-muted">Seu resumo de estudo e suas trilhas ativas.</p>
      </div>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Card>
          <p className="text-xs text-fg-subtle">Hoje</p>
          <p className="text-xl font-semibold text-fg">{formatarHoras(resumo.hojeSegundos)}</p>
        </Card>
        <Card>
          <p className="text-xs text-fg-subtle">Esta semana</p>
          <p className="text-xl font-semibold text-fg">{formatarHoras(resumo.semanaSegundos)}</p>
        </Card>
        <Card>
          <p className="text-xs text-fg-subtle">Este mês</p>
          <p className="text-xl font-semibold text-fg">{formatarHoras(resumo.mesSegundos)}</p>
        </Card>
        <Card>
          <p className="text-xs text-fg-subtle">Total</p>
          <p className="text-xl font-semibold text-fg">{formatarHoras(resumo.totalSegundos)}</p>
        </Card>
      </div>

      <div className="space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-semibold text-fg">Suas trilhas</h2>
          <Link href="/trilhas/nova" className={buttonClasses("primaria", "sm")}>
            Nova trilha
          </Link>
        </div>

        {trilhasAtivas.length === 0 ? (
          <EmptyState
            icone={<Layers />}
            titulo="Nenhuma trilha ainda"
            descricao="Diga o que você quer estudar e o Cerne monta uma estrutura completa para você adotar, editar ou usar como ponto de partida."
            acao={
              <Link href="/trilhas/nova" className={buttonClasses("primaria", "sm")}>
                Criar minha primeira trilha
              </Link>
            }
          />
        ) : (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {trilhasAtivas.slice(0, 6).map((trilha) => (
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

        {trilhas.length > 6 ? (
          <Link href="/trilhas" className="text-sm font-medium text-fg-muted hover:text-fg hover:underline">
            Ver todas as trilhas →
          </Link>
        ) : null}
      </div>

      <Card className="flex items-center justify-between">
        <div>
          <p className="text-sm font-medium text-fg">Segurança da conta</p>
          <p className="text-sm text-fg-muted">
            Encerre a sessão em todos os aparelhos onde você está logada.
          </p>
        </div>
        <LogoutAllButton />
      </Card>
    </main>
  );
}
