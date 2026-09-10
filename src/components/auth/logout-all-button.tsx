"use client";

import { useState } from "react";
import { signOut } from "next-auth/react";

import { Button } from "@/components/ui/button";

export function LogoutAllButton() {
  const [enviando, setEnviando] = useState(false);

  async function handleClick() {
    setEnviando(true);
    await fetch("/api/auth/sair-de-todos-dispositivos", { method: "POST" });
    await signOut({ callbackUrl: "/entrar" });
  }

  return (
    <Button variante="perigo" tamanho="sm" onClick={handleClick} disabled={enviando}>
      {enviando ? "Encerrando..." : "Sair de todos os dispositivos"}
    </Button>
  );
}
