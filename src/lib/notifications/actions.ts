"use server";

import { revalidatePath } from "next/cache";

import { auth } from "@/lib/auth/auth";
import * as service from "@/lib/notifications/service";
import type { CampoPreferenciaNotificacao } from "@/lib/notifications/service";

async function exigirUsuario() {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Você precisa estar logada para fazer isso.");
  }
  return session.user.id;
}

export async function listarNotificacoesAction() {
  const userId = await exigirUsuario();
  return service.listarNotificacoesApp(userId);
}

export async function contarNaoLidasAction() {
  const userId = await exigirUsuario();
  return service.contarNaoLidas(userId);
}

export async function marcarComoLidaAction(notificationId: string) {
  const userId = await exigirUsuario();
  await service.marcarComoLida(userId, notificationId);
}

export async function marcarTodasComoLidasAction() {
  const userId = await exigirUsuario();
  await service.marcarTodasComoLidas(userId);
}

export async function atualizarPreferenciasNotificacaoAction(
  dados: Partial<Record<CampoPreferenciaNotificacao, boolean>>
) {
  const userId = await exigirUsuario();
  await service.atualizarPreferenciasNotificacao(userId, dados);
  revalidatePath("/configuracoes");
}
