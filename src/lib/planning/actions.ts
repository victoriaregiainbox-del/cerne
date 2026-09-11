"use server";

import { revalidatePath } from "next/cache";

import { auth } from "@/lib/auth/auth";
import { gerarCronograma } from "@/lib/planning/generator";
import { replanejar } from "@/lib/planning/replanejamento";
import * as service from "@/lib/planning/service";
import {
  atualizarDisponibilidadeSchema,
  atualizarMetaSchema,
  criarEventoManualSchema,
  criarMetaSchema,
  gerarCronogramaSchema,
  listarEventosPeriodoSchema,
  marcarEventoConcluidoSchema,
  moverEventoSchema,
  removerEventosPorPeriodoSchema,
  replanejarSchema,
} from "@/lib/validation/planning";

async function exigirUsuario() {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Você precisa estar logada para fazer isso.");
  }
  return session.user.id;
}

function revalidarCalendario() {
  revalidatePath("/calendario");
  revalidatePath("/calendario/linha-do-tempo");
  revalidatePath("/metas");
}

// ---------------------------------------------------------------------
// Disponibilidade
// ---------------------------------------------------------------------

export async function obterDisponibilidadeAction() {
  const userId = await exigirUsuario();
  return service.obterDisponibilidade(userId);
}

export async function atualizarDisponibilidadeAction(input: unknown) {
  const userId = await exigirUsuario();
  const dados = atualizarDisponibilidadeSchema.parse(input);
  const resultado = await service.atualizarDisponibilidade(userId, dados);
  revalidarCalendario();
  return resultado;
}

// ---------------------------------------------------------------------
// Geração e replanejamento
// ---------------------------------------------------------------------

export async function gerarCronogramaAction(input: unknown) {
  const userId = await exigirUsuario();
  const dados = gerarCronogramaSchema.parse(input);
  const resumo = await gerarCronograma(userId, dados);
  revalidarCalendario();
  return resumo;
}

export async function replanejarAction(input: unknown = {}) {
  const userId = await exigirUsuario();
  const dados = replanejarSchema.parse(input);
  const resumo = await replanejar(userId, dados);
  revalidarCalendario();
  return resumo;
}

export async function contarBlocosAtrasadosAction() {
  const userId = await exigirUsuario();
  return service.contarBlocosAtrasados(userId);
}

// ---------------------------------------------------------------------
// CalendarEvent
// ---------------------------------------------------------------------

export async function listarEventosPeriodoAction(inicioISO: string, fimISO: string) {
  const userId = await exigirUsuario();
  return service.listarEventosPeriodo(userId, new Date(inicioISO), new Date(fimISO));
}

export async function criarEventoManualAction(input: unknown) {
  const userId = await exigirUsuario();
  const dados = criarEventoManualSchema.parse(input);
  const evento = await service.criarEventoManual(userId, dados);
  revalidarCalendario();
  return evento;
}

export async function moverEventoAction(eventId: string, input: unknown) {
  const userId = await exigirUsuario();
  const dados = moverEventoSchema.parse(input);
  const evento = await service.moverEvento(userId, eventId, dados.start, dados.end);
  revalidarCalendario();
  return evento;
}

export async function marcarEventoConcluidoAction(eventId: string, input: unknown) {
  const userId = await exigirUsuario();
  const dados = marcarEventoConcluidoSchema.parse(input);
  const evento = await service.marcarEventoConcluido(userId, eventId, dados.concluido);
  revalidarCalendario();
  return evento;
}

export async function removerEventoAction(eventId: string) {
  const userId = await exigirUsuario();
  await service.removerEvento(userId, eventId);
  revalidarCalendario();
}

// ---------------------------------------------------------------------
// Limpeza em massa do cronograma
// ---------------------------------------------------------------------

export async function contarEventosPorPeriodoAction(input: unknown) {
  const userId = await exigirUsuario();
  const dados = listarEventosPeriodoSchema.parse(input);
  return service.contarEventosPorPeriodo(userId, new Date(dados.inicio), new Date(dados.fim));
}

export async function removerEventosPorPeriodoAction(input: unknown) {
  const userId = await exigirUsuario();
  const dados = removerEventosPorPeriodoSchema.parse(input);
  const quantidade = await service.removerEventosPorPeriodo(userId, new Date(dados.inicio), new Date(dados.fim));
  revalidarCalendario();
  return quantidade;
}

export async function contarEventosPorTrilhaAction(trackId: string) {
  const userId = await exigirUsuario();
  return service.contarEventosPorTrilha(userId, trackId);
}

export async function removerEventosPorTrilhaAction(trackId: string) {
  const userId = await exigirUsuario();
  const quantidade = await service.removerEventosPorTrilha(userId, trackId);
  revalidarCalendario();
  return quantidade;
}

// ---------------------------------------------------------------------
// Goal (metas)
// ---------------------------------------------------------------------

export async function listarMetasAction() {
  const userId = await exigirUsuario();
  return service.listarMetas(userId);
}

export async function criarMetaAction(input: unknown) {
  const userId = await exigirUsuario();
  const dados = criarMetaSchema.parse(input);
  const meta = await service.criarMeta(userId, dados);
  revalidatePath("/metas");
  return meta;
}

export async function atualizarMetaAction(goalId: string, input: unknown) {
  const userId = await exigirUsuario();
  const dados = atualizarMetaSchema.parse(input);
  const meta = await service.atualizarMeta(userId, goalId, dados);
  revalidatePath("/metas");
  return meta;
}

export async function removerMetaAction(goalId: string) {
  const userId = await exigirUsuario();
  await service.removerMeta(userId, goalId);
  revalidatePath("/metas");
}
