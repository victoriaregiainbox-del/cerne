import { redirect } from "next/navigation";

import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/prisma";
import { listarMetas } from "@/lib/planning/service";
import { MetasClient } from "@/components/planning/metas-client";

export const metadata = {
  title: "Metas — Cerne",
};

export default async function MetasPage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/entrar");

  const [metas, trilhas] = await Promise.all([
    listarMetas(session.user.id),
    prisma.track.findMany({
      where: { userId: session.user.id, status: "ATIVA" },
      orderBy: { createdAt: "asc" },
      select: { id: true, title: true, color: true },
    }),
  ]);

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6 sm:py-8 sm:px-6">
      <MetasClient metasIniciais={metas} trilhas={trilhas} />
    </main>
  );
}
