"use client";

import { useState } from "react";
import { signOut } from "next-auth/react";

export function LogoutAllButton() {
  const [enviando, setEnviando] = useState(false);

  async function handleClick() {
    setEnviando(true);
    await fetch("/api/auth/sair-de-todos-dispositivos", { method: "POST" });
    await signOut({ callbackUrl: "/entrar" });
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={enviando}
      className="text-sm font-medium text-red-600 hover:underline disabled:opacity-60 dark:text-red-400"
    >
      {enviando ? "Encerrando sessões..." : "Sair de todos os dispositivos"}
    </button>
  );
}
