import { redirect } from "next/navigation";

import { auth } from "@/lib/auth/auth";
import { LogoutButton } from "@/components/auth/logout-button";
import { LogoutAllButton } from "@/components/auth/logout-all-button";

export const metadata = {
  title: "Painel — Cerne",
};

export default async function PainelPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/entrar");
  }

  return (
    <main className="flex flex-1 flex-col items-center bg-zinc-50 px-4 py-16 dark:bg-black">
      <div className="w-full max-w-lg space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
            Olá, {session.user.name ?? session.user.email}
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            A fundação do Cerne está pronta. As trilhas de estudo entram na
            próxima fase.
          </p>
        </div>

        <div className="flex items-center gap-4">
          <LogoutButton />
          <LogoutAllButton />
        </div>
      </div>
    </main>
  );
}
