import { redirect } from "next/navigation";

import { auth } from "@/lib/auth/auth";
import { ChatWindow } from "@/components/assistant/chat-window";

export const metadata = {
  title: "Assistente — Cerne",
};

export default async function AssistentePage() {
  const session = await auth();
  if (!session?.user?.id) redirect("/entrar");

  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 py-6 sm:py-10 sm:px-6">
      <div className="mb-6">
        <h1 className="text-2xl font-semibold text-fg">Assistente de estudos</h1>
        <p className="text-sm text-fg-muted">
          Envie um texto ou uma imagem — print de curso, ementa, certificado ou anotação — e peça
          sugestões de tópicos, um resumo de habilidades, projetos práticos ou um plano de estudos.
        </p>
      </div>

      <ChatWindow />
    </main>
  );
}
