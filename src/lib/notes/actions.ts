"use server";

import { revalidatePath } from "next/cache";

import { auth } from "@/lib/auth/auth";
import * as service from "@/lib/notes/service";
import { atualizarAnotacaoSchema, criarAnotacaoSchema, filtrosAnotacoesSchema } from "@/lib/validation/notes";

async function exigirUsuario() {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Você precisa estar logada para fazer isso.");
  }
  return session.user.id;
}

function revalidarAnotacoes(noteId?: string, trackId?: string | null) {
  revalidatePath("/anotacoes");
  if (noteId) revalidatePath(`/anotacoes/${noteId}`);
  if (trackId) {
    revalidatePath(`/trilhas/${trackId}`);
    revalidatePath(`/trilhas/${trackId}/anotacoes`);
  }
}

export async function listarAnotacoesAction(filtros?: unknown) {
  const userId = await exigirUsuario();
  const dados = filtros ? filtrosAnotacoesSchema.parse(filtros) : undefined;
  return service.listarAnotacoes(userId, dados);
}

export async function obterAnotacaoAction(noteId: string) {
  const userId = await exigirUsuario();
  return service.obterAnotacao(userId, noteId);
}

export async function listarTrilhasParaVinculoAction() {
  const userId = await exigirUsuario();
  return service.listarTrilhasParaVinculo(userId);
}

export async function listarTagsUsadasAction() {
  const userId = await exigirUsuario();
  return service.listarTagsUsadas(userId);
}

export async function criarAnotacaoAction(input: unknown) {
  const userId = await exigirUsuario();
  const dados = criarAnotacaoSchema.parse(input);
  const anotacao = await service.criarAnotacao(userId, dados);
  revalidarAnotacoes(anotacao.id, anotacao.trackId);
  return anotacao;
}

export async function atualizarAnotacaoAction(noteId: string, input: unknown) {
  const userId = await exigirUsuario();
  const dados = atualizarAnotacaoSchema.parse(input);
  const anotacao = await service.atualizarAnotacao(userId, noteId, dados);
  revalidarAnotacoes(noteId, anotacao.trackId);
  return anotacao;
}

export async function removerAnotacaoAction(noteId: string) {
  const userId = await exigirUsuario();
  const anotacao = await service.removerAnotacao(userId, noteId);
  revalidarAnotacoes(undefined, anotacao.trackId);
}
