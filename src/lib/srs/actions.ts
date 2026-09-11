"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { auth } from "@/lib/auth/auth";
import { revisarCartaoDeUsuario } from "@/lib/srs/service";
import { verificarConquistas } from "@/lib/growth/achievements";

const notaSchema = z.enum(["novamente", "dificil", "bom", "facil"]);

export async function revisarCartaoAction(reviewCardId: string, nota: unknown) {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Você precisa estar logada para fazer isso.");

  const notaValidada = notaSchema.parse(nota);
  const cartao = await revisarCartaoDeUsuario(session.user.id, reviewCardId, notaValidada);
  revalidatePath("/revisao");
  const conquistasDesbloqueadas = await verificarConquistas(session.user.id);
  return { ...cartao, conquistasDesbloqueadas };
}
