import type { MetricaMeta, PeriodoMeta } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { ErroPermissao } from "@/lib/planning/errors";

export { ErroPermissao };

// ---------------------------------------------------------------------
// Verificação de propriedade
// ---------------------------------------------------------------------

async function garantirDonaDaTrilha(userId: string, trackId: string) {
  const trilha = await prisma.track.findFirst({ where: { id: trackId, userId }, select: { id: true } });
  if (!trilha) throw new ErroPermissao();
  return trilha;
}

async function garantirDonaDoEvento(userId: string, eventId: string) {
  const evento = await prisma.calendarEvent.findFirst({ where: { id: eventId, userId } });
  if (!evento) throw new ErroPermissao("Este bloco de estudo não foi encontrado.");
  return evento;
}

async function garantirDonaDaMeta(userId: string, goalId: string) {
  const meta = await prisma.goal.findFirst({ where: { id: goalId, userId } });
  if (!meta) throw new ErroPermissao("Esta meta não foi encontrada.");
  return meta;
}

// Resolve o tópico e devolve a trilha dele, garantindo que pertence à
// pessoa logada e (se uma trackId foi informada) que bate com a trilha do
// tópico — evita criar um bloco cujo tópico é de uma trilha diferente da
// declarada.
async function resolverTopico(userId: string, topicId: string, trackId?: string) {
  const topico = await prisma.topic.findFirst({
    where: { id: topicId, module: { axis: { track: { userId } } } },
    select: { id: true, module: { select: { axis: { select: { trackId: true } } } } },
  });
  if (!topico) throw new ErroPermissao("Tópico não encontrado.");

  const trackIdDoTopico = topico.module.axis.trackId;
  if (trackId && trackId !== trackIdDoTopico) {
    throw new Error("Esse tópico não pertence à trilha informada.");
  }
  return trackIdDoTopico;
}

// ---------------------------------------------------------------------
// CalendarEvent
// ---------------------------------------------------------------------

export async function listarEventosPeriodo(userId: string, inicio: Date, fim: Date) {
  return prisma.calendarEvent.findMany({
    where: { userId, start: { lt: fim }, end: { gt: inicio } },
    orderBy: { start: "asc" },
    include: {
      track: { select: { id: true, title: true, color: true, slug: true } },
      topic: { select: { id: true, title: true, module: { select: { id: true, title: true } } } },
    },
  });
}

export async function contarBlocosAtrasados(userId: string) {
  return prisma.calendarEvent.count({
    where: { userId, source: "PORTAL", concluido: false, end: { lt: new Date() } },
  });
}

export async function criarEventoManual(
  userId: string,
  dados: { trackId?: string; topicId?: string; titulo: string; start: string; end: string }
) {
  let trackId = dados.trackId ?? null;

  if (dados.topicId) {
    trackId = await resolverTopico(userId, dados.topicId, dados.trackId);
  } else if (dados.trackId) {
    await garantirDonaDaTrilha(userId, dados.trackId);
  }

  const start = new Date(dados.start);
  const end = new Date(dados.end);
  if (end <= start) throw new Error("O horário final precisa vir depois do horário inicial.");

  return prisma.calendarEvent.create({
    data: {
      userId,
      trackId,
      topicId: dados.topicId ?? null,
      title: dados.titulo,
      start,
      end,
      source: "PORTAL",
    },
  });
}

export async function moverEvento(userId: string, eventId: string, novoInicio: string, novoFim: string) {
  await garantirDonaDoEvento(userId, eventId);

  const start = new Date(novoInicio);
  const end = new Date(novoFim);
  if (end <= start) throw new Error("O horário final precisa vir depois do horário inicial.");

  return prisma.calendarEvent.update({ where: { id: eventId }, data: { start, end } });
}

export async function marcarEventoConcluido(userId: string, eventId: string, concluido: boolean) {
  await garantirDonaDoEvento(userId, eventId);
  return prisma.calendarEvent.update({ where: { id: eventId }, data: { concluido } });
}

export async function removerEvento(userId: string, eventId: string) {
  await garantirDonaDoEvento(userId, eventId);
  await prisma.calendarEvent.delete({ where: { id: eventId } });
}

// ---------------------------------------------------------------------
// Goal (metas)
// ---------------------------------------------------------------------

async function calcularValorAlcancado(
  userId: string,
  meta: { trackId: string | null; metric: MetricaMeta; startDate: Date; endDate: Date }
): Promise<number> {
  switch (meta.metric) {
    case "TEMPO_MINUTOS": {
      const agregada = await prisma.studySession.aggregate({
        where: {
          userId,
          trackId: meta.trackId ?? undefined,
          startedAt: { gte: meta.startDate, lte: meta.endDate },
        },
        _sum: { durationSeconds: true },
      });
      return Math.round((agregada._sum.durationSeconds ?? 0) / 60);
    }

    case "TOPICOS": {
      return prisma.topic.count({
        where: {
          completedAt: { gte: meta.startDate, lte: meta.endDate },
          module: { axis: { track: { userId, id: meta.trackId ?? undefined } } },
        },
      });
    }

    case "QUESTOES": {
      return prisma.questionAttempt.count({
        where: {
          userId,
          answeredAt: { gte: meta.startDate, lte: meta.endDate },
          question: meta.trackId ? { trackId: meta.trackId } : undefined,
        },
      });
    }
  }
}

// Recalcula e persiste o achievedValue de uma meta a partir dos dados reais
// (sessões de estudo, tópicos concluídos ou tentativas de questão). Chamada
// sob demanda ao listar metas — não precisa ser em tempo real.
export async function recalcularProgressoDaMeta(userId: string, goalId: string) {
  const meta = await garantirDonaDaMeta(userId, goalId);
  const achievedValue = await calcularValorAlcancado(userId, meta);
  return prisma.goal.update({ where: { id: goalId }, data: { achievedValue } });
}

export async function listarMetas(userId: string) {
  const metas = await prisma.goal.findMany({
    where: { userId },
    orderBy: [{ endDate: "asc" }],
    include: { track: { select: { id: true, title: true, color: true, slug: true } } },
  });

  return Promise.all(
    metas.map(async (meta) => {
      const achievedValue = await calcularValorAlcancado(userId, meta);
      if (achievedValue !== meta.achievedValue) {
        await prisma.goal.update({ where: { id: meta.id }, data: { achievedValue } });
      }
      return { ...meta, achievedValue };
    })
  );
}

export async function criarMeta(
  userId: string,
  dados: {
    trackId?: string;
    period: PeriodoMeta;
    metric: MetricaMeta;
    targetValue: number;
    startDate: string;
    endDate: string;
  }
) {
  if (dados.trackId) await garantirDonaDaTrilha(userId, dados.trackId);

  return prisma.goal.create({
    data: {
      userId,
      trackId: dados.trackId ?? null,
      period: dados.period,
      metric: dados.metric,
      targetValue: dados.targetValue,
      startDate: new Date(dados.startDate),
      endDate: new Date(dados.endDate),
    },
  });
}

export async function atualizarMeta(
  userId: string,
  goalId: string,
  dados: { targetValue?: number; startDate?: string; endDate?: string }
) {
  await garantirDonaDaMeta(userId, goalId);

  return prisma.goal.update({
    where: { id: goalId },
    data: {
      targetValue: dados.targetValue,
      startDate: dados.startDate ? new Date(dados.startDate) : undefined,
      endDate: dados.endDate ? new Date(dados.endDate) : undefined,
    },
  });
}

export async function removerMeta(userId: string, goalId: string) {
  await garantirDonaDaMeta(userId, goalId);
  await prisma.goal.delete({ where: { id: goalId } });
}

// ---------------------------------------------------------------------
// Disponibilidade declarada (usada pelo gerador de cronograma)
// ---------------------------------------------------------------------

export async function atualizarDisponibilidade(
  userId: string,
  dados: { horasSemanais?: number | null; faixas: { weekday: number; startMinute: number; endMinute: number }[] }
) {
  return prisma.user.update({
    where: { id: userId },
    data: {
      weeklyHoursAvailable: dados.horasSemanais,
      availability: dados.faixas,
    },
    select: { availability: true, weeklyHoursAvailable: true },
  });
}

export async function obterDisponibilidade(userId: string) {
  const usuario = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: { availability: true, weeklyHoursAvailable: true, timezone: true },
  });

  return {
    faixas: Array.isArray(usuario.availability)
      ? (usuario.availability as { weekday: number; startMinute: number; endMinute: number }[])
      : [],
    horasSemanais: usuario.weeklyHoursAvailable,
    timezone: usuario.timezone,
  };
}
