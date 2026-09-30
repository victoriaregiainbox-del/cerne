"use server";

import { revalidatePath } from "next/cache";

import { auth } from "@/lib/auth/auth";
import { resolverCurriculo } from "@/lib/curriculum/resolve";
import { adotarCurriculoComoTrilha, criarTrilhaVazia } from "@/lib/tracks/materialize";
import { registrarSessaoEstudo, type DadosNovaSessao } from "@/lib/tracks/sessions";
import { verificarConquistas } from "@/lib/growth/achievements";
import * as service from "@/lib/tracks/service";
import {
  atualizarEixoSchema,
  atualizarModuloSchema,
  atualizarTopicoSchema,
  atualizarTrilhaSchema,
  criarEixoSchema,
  criarModuloSchema,
  criarTopicoSchema,
  criarTrilhaVaziaSchema,
  marcarModuloEstudadoSchema,
  reordenarSchema,
} from "@/lib/validation/tracks";

async function exigirUsuario() {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Você precisa estar logada para fazer isso.");
  }
  return session.user.id;
}

function revalidarTrilha(trackId: string) {
  revalidatePath("/trilhas");
  revalidatePath(`/trilhas/${trackId}`);
}

// ---------------------------------------------------------------------
// Geração e adoção de currículo
// ---------------------------------------------------------------------

export async function gerarCurriculoAction(assuntoLivre: string) {
  await exigirUsuario();
  return resolverCurriculo(assuntoLivre);
}

export async function adotarCurriculoAction(input: {
  blueprint: Parameters<typeof adotarCurriculoComoTrilha>[0]["blueprint"];
  origin: "CURADA" | "GERADA_IA";
  curriculumTemplateId?: string;
  indicesEixosSelecionados?: number[];
}) {
  const userId = await exigirUsuario();
  const trilha = await adotarCurriculoComoTrilha({ userId, ...input });
  revalidarTrilha(trilha.id);
  return trilha;
}

export async function criarTrilhaVaziaAction(input: unknown) {
  const userId = await exigirUsuario();
  const dados = criarTrilhaVaziaSchema.parse(input);
  const trilha = await criarTrilhaVazia({ userId, titulo: dados.titulo, descricao: dados.descricao });
  revalidarTrilha(trilha.id);
  return trilha;
}

// ---------------------------------------------------------------------
// Trilha
// ---------------------------------------------------------------------

export async function atualizarTrilhaAction(trackId: string, input: unknown) {
  const userId = await exigirUsuario();
  const dados = atualizarTrilhaSchema.parse(input);
  const trilha = await service.atualizarTrilha(userId, trackId, dados);
  revalidarTrilha(trackId);
  return trilha;
}

export async function arquivarTrilhaAction(trackId: string) {
  const userId = await exigirUsuario();
  await service.atualizarTrilha(userId, trackId, { status: "ARQUIVADA" });
  revalidarTrilha(trackId);
}

export async function reativarTrilhaAction(trackId: string) {
  const userId = await exigirUsuario();
  await service.atualizarTrilha(userId, trackId, { status: "ATIVA" });
  revalidarTrilha(trackId);
}

export async function excluirTrilhaAction(trackId: string) {
  const userId = await exigirUsuario();
  await service.excluirTrilha(userId, trackId);
  revalidatePath("/trilhas");
}

// ---------------------------------------------------------------------
// Eixo
// ---------------------------------------------------------------------

export async function criarEixoAction(trackId: string, input: unknown) {
  const userId = await exigirUsuario();
  const dados = criarEixoSchema.parse(input);
  const eixo = await service.criarEixo(userId, trackId, dados);
  revalidarTrilha(trackId);
  return eixo;
}

export async function atualizarEixoAction(trackId: string, axisId: string, input: unknown) {
  const userId = await exigirUsuario();
  const dados = atualizarEixoSchema.parse(input);
  const eixo = await service.atualizarEixo(userId, axisId, dados);
  revalidarTrilha(trackId);
  return eixo;
}

export async function removerEixoAction(trackId: string, axisId: string) {
  const userId = await exigirUsuario();
  await service.removerEixo(userId, axisId);
  revalidarTrilha(trackId);
}

export async function reordenarEixosAction(trackId: string, input: unknown) {
  const userId = await exigirUsuario();
  const { ids } = reordenarSchema.parse(input);
  await service.reordenarEixos(userId, trackId, ids);
  revalidarTrilha(trackId);
}

// ---------------------------------------------------------------------
// Módulo
// ---------------------------------------------------------------------

export async function criarModuloAction(trackId: string, axisId: string, input: unknown) {
  const userId = await exigirUsuario();
  const dados = criarModuloSchema.parse(input);
  const modulo = await service.criarModulo(userId, axisId, dados);
  revalidarTrilha(trackId);
  return modulo;
}

export async function atualizarModuloAction(trackId: string, moduleId: string, input: unknown) {
  const userId = await exigirUsuario();
  const dados = atualizarModuloSchema.parse(input);
  const modulo = await service.atualizarModulo(userId, moduleId, dados);
  revalidarTrilha(trackId);
  return modulo;
}

export async function marcarModuloEstudadoAction(trackId: string, moduleId: string, input: unknown) {
  const userId = await exigirUsuario();
  const { estudado } = marcarModuloEstudadoSchema.parse(input);
  const modulo = await service.marcarModuloComoEstudado(userId, moduleId, estudado);
  revalidarTrilha(trackId);
  return modulo;
}

export async function removerModuloAction(trackId: string, moduleId: string) {
  const userId = await exigirUsuario();
  await service.removerModulo(userId, moduleId);
  revalidarTrilha(trackId);
}

export async function reordenarModulosAction(trackId: string, axisId: string, input: unknown) {
  const userId = await exigirUsuario();
  const { ids } = reordenarSchema.parse(input);
  await service.reordenarModulos(userId, axisId, ids);
  revalidarTrilha(trackId);
}

// ---------------------------------------------------------------------
// Tópico
// ---------------------------------------------------------------------

export async function criarTopicoAction(trackId: string, moduleId: string, input: unknown) {
  const userId = await exigirUsuario();
  const dados = criarTopicoSchema.parse(input);
  const topico = await service.criarTopico(userId, moduleId, dados);
  revalidarTrilha(trackId);
  return topico;
}

export async function atualizarTopicoAction(trackId: string, topicId: string, input: unknown) {
  const userId = await exigirUsuario();
  const dados = atualizarTopicoSchema.parse(input);
  const topico = await service.atualizarTopico(userId, topicId, dados);
  revalidarTrilha(trackId);
  const conquistasDesbloqueadas =
    dados.status === "CONCLUIDO" || dados.status === "DOMINADO" ? await verificarConquistas(userId) : [];
  return { ...topico, conquistasDesbloqueadas };
}

export async function removerTopicoAction(trackId: string, topicId: string) {
  const userId = await exigirUsuario();
  await service.removerTopico(userId, topicId);
  revalidarTrilha(trackId);
}

export async function reordenarTopicosAction(trackId: string, moduleId: string, input: unknown) {
  const userId = await exigirUsuario();
  const { ids } = reordenarSchema.parse(input);
  await service.reordenarTopicos(userId, moduleId, ids);
  revalidarTrilha(trackId);
}

// ---------------------------------------------------------------------
// Sessões de estudo
// ---------------------------------------------------------------------

export async function registrarSessaoAction(dados: DadosNovaSessao) {
  const userId = await exigirUsuario();
  const sessao = await registrarSessaoEstudo(userId, dados);
  revalidarTrilha(dados.trackId);
  revalidatePath("/painel");
  const conquistasDesbloqueadas = await verificarConquistas(userId);
  return { ...sessao, conquistasDesbloqueadas };
}
