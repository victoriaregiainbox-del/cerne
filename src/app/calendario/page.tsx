import { redirect } from "next/navigation";

import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/prisma";
import { obterDisponibilidade } from "@/lib/planning/service";
import { CalendarioClient } from "@/components/planning/calendario-client";

export const metadata = {
  title: "Calendário — Cerne",
};

export default async function CalendarioPage({
  searchParams,
}: {
  searchParams: Promise<{ trilha?: string }>;
}) {
  const { trilha } = await searchParams;
  const session = await auth();
  if (!session?.user?.id) redirect("/entrar");

  const [trilhas, disponibilidade] = await Promise.all([
    prisma.track.findMany({
      where: { userId: session.user.id, status: "ATIVA" },
      orderBy: { createdAt: "asc" },
      select: { id: true, title: true, color: true },
    }),
    obterDisponibilidade(session.user.id),
  ]);

  return (
    <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-6 sm:py-8 sm:px-6">
      <CalendarioClient
        trilhas={trilhas}
        disponibilidadeInicial={{ faixas: disponibilidade.faixas, horasSemanais: disponibilidade.horasSemanais }}
        trilhaPreSelecionadaId={trilha}
      />
    </main>
  );
}
