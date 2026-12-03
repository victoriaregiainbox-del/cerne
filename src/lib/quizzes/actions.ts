"use server";

import { revalidatePath } from "next/cache";

import { auth } from "@/lib/auth/auth";
import { verificarConquistas } from "@/lib/growth/achievements";
import * as service from "@/lib/quizzes/service";
import { traduzirErroGeracao } from "@/lib/quizzes/generate-from-notes";
import {
  criarQuestaoSchema,
  filtrosQuestoesSchema,
  configSimuladoSchema,
  registrarRespostaSchema,
  gerarQuestoesIaSchema,
  gerarQuestoesDasAnotacoesSchema,
  corrigirProvaSchema,
} from "@/lib/validation/quizzes";

async function exigirUsuario() {
  const session = await auth();
  if (!session?.user?.id) throw new Error("Você precisa estar logada para fazer isso.");
  return session.user.id;
}

export async function listarQuestoesAction(trackId: string, filtros?: unknown) {
  const userId = await exigirUsuario();
  const dados = filtros ? filtrosQuestoesSchema.parse(filtros) : undefined;
  return service.listarQuestoesDaTrilha(userId, trackId, dados);
}

export async function criarQuestaoAction(trackId: string, input: unknown) {
  const userId = await exigirUsuario();
  const dados = criarQuestaoSchema.parse(input);
  const questao = await service.criarQuestao(userId, trackId, dados);
  revalidatePath(`/trilhas/${trackId}/questoes`);
  return questao;
}

export async function atualizarQuestaoAction(trackId: string, questionId: string, input: unknown) {
  const userId = await exigirUsuario();
  const dados = criarQuestaoSchema.parse(input);
  const questao = await service.atualizarQuestao(userId, questionId, dados);
  revalidatePath(`/trilhas/${trackId}/questoes`);
  return questao;
}

export async function removerQuestaoAction(trackId: string, questionId: string) {
  const userId = await exigirUsuario();
  await service.removerQuestao(userId, questionId);
  revalidatePath(`/trilhas/${trackId}/questoes`);
}

export async function gerarQuestoesComIAAction(trackId: string, input: unknown) {
  const userId = await exigirUsuario();
  const { moduleId } = gerarQuestoesIaSchema.parse(input);
  const questoes = await service.gerarQuestoesParaModulo(userId, trackId, moduleId);
  revalidatePath(`/trilhas/${trackId}/questoes`);
  return questoes;
}

// Devolve só o resumo (quantas questões, quantas anotações) em vez das
// questões em si: a página recarrega a lista depois, e o resumo é o que o
// diálogo mostra à pessoa.
export type ResultadoGeracaoDasAnotacoes =
  | { ok: true; quantidade: number; anotacoesUsadas: number; truncado: boolean }
  | { ok: false; erro: string };

export async function gerarQuestoesDasAnotacoesAction(
  trackId: string,
  input: unknown
): Promise<ResultadoGeracaoDasAnotacoes> {
  try {
    const userId = await exigirUsuario();
    const dados = gerarQuestoesDasAnotacoesSchema.parse(input);
    const resumo = await service.gerarQuestoesDasAnotacoesDaTrilha(userId, trackId, dados);
    revalidatePath(`/trilhas/${trackId}/questoes`);
    return { ok: true, ...resumo };
  } catch (erro) {
    console.error("Falha ao gerar questões a partir das anotações:", erro);
    return { ok: false, erro: traduzirErroGeracao(erro) };
  }
}

export type ResultadoDaProva =
  | {
      ok: true;
      quizId: string;
      acertos: number;
      total: number;
      scorePercent: number;
      resultados: { id: string; acertou: boolean; respostaCorreta: unknown; explicacao: string | null }[];
      conquistasDesbloqueadas: Awaited<ReturnType<typeof verificarConquistas>>;
    }
  | { ok: false; erro: string };

export async function corrigirProvaAction(trackId: string, input: unknown): Promise<ResultadoDaProva> {
  try {
    const userId = await exigirUsuario();
    const { questionIds, respostas } = corrigirProvaSchema.parse(input);
    const resultado = await service.corrigirProva(userId, trackId, questionIds, respostas);
    revalidatePath(`/trilhas/${trackId}/questoes`);
    revalidatePath(`/trilhas/${trackId}/simulados`);
    const conquistasDesbloqueadas = await verificarConquistas(userId);
    return { ok: true, ...resultado, conquistasDesbloqueadas };
  } catch (erro) {
    console.error("Falha ao corrigir a prova:", erro);
    const mensagem = erro instanceof Error && erro.name === "ErroPermissao" ? erro.message : null;
    return { ok: false, erro: mensagem ?? "Não consegui corrigir a prova agora. Tente de novo em instantes." };
  }
}

export async function listarSimuladosAction(trackId: string) {
  const userId = await exigirUsuario();
  return service.listarSimuladosDaTrilha(userId, trackId);
}

export async function criarSimuladoAction(trackId: string, input: unknown) {
  const userId = await exigirUsuario();
  const dados = configSimuladoSchema.parse(input);
  const quiz = await service.criarSimulado(userId, trackId, dados);
  revalidatePath(`/trilhas/${trackId}/simulados`);
  return quiz;
}

export async function obterSimuladoAction(quizId: string) {
  const userId = await exigirUsuario();
  return service.obterSimulado(userId, quizId);
}

export async function registrarRespostaAction(quizId: string, input: unknown) {
  const userId = await exigirUsuario();
  const { questionId, resposta } = registrarRespostaSchema.parse(input);
  return service.registrarResposta(userId, quizId, questionId, resposta);
}

export async function finalizarSimuladoAction(quizId: string) {
  const userId = await exigirUsuario();
  const quiz = await service.finalizarSimulado(userId, quizId);
  revalidatePath(`/simulados/${quizId}`);
  revalidatePath(`/trilhas/${quiz.trackId}/simulados`);
  const conquistasDesbloqueadas = await verificarConquistas(userId);
  return { ...quiz, conquistasDesbloqueadas };
}

export async function obterTaxaAcertoPorModuloAction(trackId: string) {
  const userId = await exigirUsuario();
  return service.obterTaxaAcertoPorModulo(userId, trackId);
}

export async function obterCadernoDeErrosAction(trackId: string) {
  const userId = await exigirUsuario();
  return service.obterCadernoDeErros(userId, trackId);
}

export async function refazerCadernoDeErrosAction(trackId: string) {
  const userId = await exigirUsuario();
  const quiz = await service.refazerCadernoDeErros(userId, trackId);
  revalidatePath(`/trilhas/${trackId}/simulados`);
  return quiz;
}
