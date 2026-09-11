"use server";

import { auth } from "@/lib/auth/auth";
import { buscarGlobal } from "@/lib/search/service";

async function exigirUsuario() {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Você precisa estar logada para fazer isso.");
  }
  return session.user.id;
}

export async function buscarGlobalAction(termo: string) {
  const userId = await exigirUsuario();
  return buscarGlobal(userId, termo);
}
