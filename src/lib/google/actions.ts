"use server";

import { revalidatePath } from "next/cache";

import { auth } from "@/lib/auth/auth";
import { desconectarGoogle, atualizarPreferenciasGoogle } from "@/lib/google/service";
import { sincronizarAgora } from "@/lib/google/sync";

async function exigirUsuario() {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Você precisa estar logada para fazer isso.");
  return session.user.id;
}

export async function desconectarGoogleAction() {
  const userId = await exigirUsuario();
  await desconectarGoogle(userId);
  revalidatePath("/configuracoes");
  revalidatePath("/calendario");
}

export async function atualizarPreferenciasGoogleAction(dados: {
  calendarEnabled?: boolean;
  driveEnabled?: boolean;
}) {
  const userId = await exigirUsuario();
  await atualizarPreferenciasGoogle(userId, dados);
  revalidatePath("/configuracoes");
}

export async function sincronizarAgoraAction() {
  const userId = await exigirUsuario();
  const resultado = await sincronizarAgora(userId);
  revalidatePath("/configuracoes");
  revalidatePath("/calendario");
  return resultado;
}
