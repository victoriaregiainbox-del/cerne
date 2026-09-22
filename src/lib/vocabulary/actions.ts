"use server";

import { revalidatePath } from "next/cache";

import { auth } from "@/lib/auth/auth";
import * as service from "@/lib/vocabulary/service";
import { salvarPalavraVocabularioSchema } from "@/lib/validation/vocabulary";

async function exigirUsuario() {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Você precisa estar logada para fazer isso.");
  }
  return session.user.id;
}

export async function listarVocabularioAction() {
  const userId = await exigirUsuario();
  return service.listarVocabulario(userId);
}

export async function salvarPalavraVocabularioAction(input: unknown) {
  const userId = await exigirUsuario();
  const dados = salvarPalavraVocabularioSchema.parse(input);
  const entrada = await service.salvarPalavraVocabulario(userId, dados);
  revalidatePath("/vocabulario");
  return entrada;
}

export async function removerPalavraVocabularioAction(entryId: string) {
  const userId = await exigirUsuario();
  await service.removerPalavraVocabulario(userId, entryId);
  revalidatePath("/vocabulario");
}
