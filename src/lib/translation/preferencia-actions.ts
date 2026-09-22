"use server";

import { revalidatePath } from "next/cache";

import { auth } from "@/lib/auth/auth";
import { atualizarPreferenciaTraducao } from "@/lib/translation/preferencia-service";

export async function atualizarPreferenciaTraducaoAction(ativado: boolean) {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Você precisa estar logada para fazer isso.");
  }
  await atualizarPreferenciaTraducao(session.user.id, ativado);
  revalidatePath("/configuracoes");
}
