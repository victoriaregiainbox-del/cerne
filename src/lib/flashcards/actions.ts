"use server";

import { revalidatePath } from "next/cache";

import { auth } from "@/lib/auth/auth";
import * as service from "@/lib/flashcards/service";
import { criarBaralhoSchema, criarFlashcardSchema, atualizarFlashcardSchema } from "@/lib/validation/flashcards";

async function exigirUsuario() {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Você precisa estar logada para fazer isso.");
  return session.user.id;
}

export async function criarBaralhoAction(trackId: string, input: unknown) {
  const userId = await exigirUsuario();
  const dados = criarBaralhoSchema.parse(input);
  const baralho = await service.criarBaralho(userId, trackId, dados);
  revalidatePath(`/trilhas/${trackId}/flashcards`);
  return baralho;
}

export async function removerBaralhoAction(trackId: string, deckId: string) {
  const userId = await exigirUsuario();
  await service.removerBaralho(userId, deckId);
  revalidatePath(`/trilhas/${trackId}/flashcards`);
}

export async function criarFlashcardAction(trackId: string, deckId: string, input: unknown) {
  const userId = await exigirUsuario();
  const dados = criarFlashcardSchema.parse(input);
  const flashcard = await service.criarFlashcard(userId, deckId, dados);
  revalidatePath(`/trilhas/${trackId}/flashcards`);
  revalidatePath(`/trilhas/${trackId}/flashcards/${deckId}`);
  return flashcard;
}

export async function atualizarFlashcardAction(
  trackId: string,
  deckId: string,
  flashcardId: string,
  input: unknown
) {
  const userId = await exigirUsuario();
  const dados = atualizarFlashcardSchema.parse(input);
  const flashcard = await service.atualizarFlashcard(userId, flashcardId, dados);
  revalidatePath(`/trilhas/${trackId}/flashcards/${deckId}`);
  return flashcard;
}

export async function removerFlashcardAction(trackId: string, deckId: string, flashcardId: string) {
  const userId = await exigirUsuario();
  await service.removerFlashcard(userId, flashcardId);
  revalidatePath(`/trilhas/${trackId}/flashcards/${deckId}`);
}
