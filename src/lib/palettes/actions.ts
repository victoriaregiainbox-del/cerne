"use server";

import { ZodError } from "zod";

import { auth } from "@/lib/auth/auth";
import * as service from "@/lib/palettes/service";
import { corDaPaletaSchema, criarPaletaSchema, renomearPaletaSchema } from "@/lib/validation/palettes";

export interface PaletaDeCores {
  id: string;
  name: string;
  colors: string[];
}

export type ResultadoPaleta<T> = { ok: true; dados: T } | { ok: false; erro: string };

async function exigirUsuario() {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Você precisa estar logada para fazer isso.");
  }
  return session.user.id;
}

// Erros lançados por uma Server Action chegam ao navegador em produção como
// uma mensagem genérica (o texto original é escondido de propósito). Como
// "você já tem 20 paletas" ou "nome vazio" são respostas esperadas — não
// falhas — elas voltam como resultado normal, com a mensagem preservada.
async function executar<T>(operacao: (userId: string) => Promise<T>): Promise<ResultadoPaleta<T>> {
  const userId = await exigirUsuario();
  try {
    return { ok: true, dados: await operacao(userId) };
  } catch (erro) {
    if (erro instanceof service.ErroPaleta) return { ok: false, erro: erro.message };
    if (erro instanceof ZodError) return { ok: false, erro: erro.issues[0]?.message ?? "Dados inválidos." };
    throw erro;
  }
}

// Sem revalidatePath: as paletas só aparecem dentro do popover de cores do
// editor, que busca a lista ao abrir — não há nenhuma página renderizada no
// servidor que dependa delas.
export async function listarPaletasAction(): Promise<PaletaDeCores[]> {
  const userId = await exigirUsuario();
  return service.listarPaletas(userId);
}

export async function criarPaletaAction(input: unknown) {
  return executar((userId) => {
    const dados = criarPaletaSchema.parse(input);
    return service.criarPaleta(userId, dados.nome, dados.hex);
  });
}

export async function renomearPaletaAction(paletaId: string, input: unknown) {
  return executar((userId) => service.renomearPaleta(userId, paletaId, renomearPaletaSchema.parse(input).nome));
}

export async function excluirPaletaAction(paletaId: string) {
  return executar((userId) => service.excluirPaleta(userId, paletaId));
}

export async function adicionarCorNaPaletaAction(paletaId: string, input: unknown) {
  return executar((userId) => service.adicionarCor(userId, paletaId, corDaPaletaSchema.parse(input).hex));
}

export async function removerCorDaPaletaAction(paletaId: string, input: unknown) {
  return executar((userId) => service.removerCor(userId, paletaId, corDaPaletaSchema.parse(input).hex));
}
