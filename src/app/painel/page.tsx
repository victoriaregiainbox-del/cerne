import { redirect } from "next/navigation";

import { auth } from "@/lib/auth/auth";
import { LogoutAllButton } from "@/components/auth/logout-all-button";
import { Card } from "@/components/ui/card";

export const metadata = {
  title: "Painel — Cerne",
};

export default async function PainelPage() {
  const session = await auth();

  if (!session?.user) {
    redirect("/entrar");
  }

  return (
    <main className="flex flex-1 flex-col items-center bg-bg-subtle px-4 py-16">
      <div className="w-full max-w-lg space-y-6">
        <div>
          <h1 className="text-2xl font-semibold text-fg">
            Olá, {session.user.name ?? session.user.email}
          </h1>
          <p className="text-sm text-fg-muted">
            A fundação e a identidade visual do Cerne estão prontas. As
            trilhas de estudo entram na próxima fase.
          </p>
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
      </div>
    </main>
  );
}
