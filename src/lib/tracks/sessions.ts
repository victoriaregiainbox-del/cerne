import { prisma } from "@/lib/prisma";
import { ErroPermissao } from "@/lib/tracks/service";

export interface DadosNovaSessao {
  trackId: string;
  topicId?: string;
  activityType: "PRATICA" | "QUESTAO" | "PROJETO" | "LEITURA" | "FLASHCARD";
  startedAt: string;
  endedAt: string;
  focusRating?: number;
  note?: string;
  pomodoroConfig?: {
    focusMin: number;
    shortBreakMin: number;
    longBreakMin: number;
    ciclosAteDescansoLongo: number;
  };
}

export async function registrarSessaoEstudo(userId: string, dados: DadosNovaSessao) {
  const trilha = await prisma.track.findFirst({
    where: { id: dados.trackId, userId },
    select: { id: true },
  });
  if (!trilha) throw new ErroPermissao("Trilha não encontrada.");

  if (dados.topicId) {
    const topico = await prisma.topic.findFirst({
      where: { id: dados.topicId, module: { axis: { trackId: dados.trackId } } },
      select: { id: true },
    });
    if (!topico) throw new ErroPermissao("Tópico não encontrado nesta trilha.");
  }

  const inicio = new Date(dados.startedAt);
  const fim = new Date(dados.endedAt);
  const duracaoSegundos = Math.max(0, Math.round((fim.getTime() - inicio.getTime()) / 1000));

  return prisma.studySession.create({
    data: {
      userId,
      trackId: dados.trackId,
      topicId: dados.topicId,
      activityType: dados.activityType,
      startedAt: inicio,
      endedAt: fim,
      durationSeconds: duracaoSegundos,
      focusRating: dados.focusRating,
      note: dados.note,
      pomodoroConfig: dados.pomodoroConfig,
    },
  });
}

export interface FiltrosSessoes {
  trackId?: string;
  de?: string;
  ate?: string;
}

export async function listarSessoes(userId: string, filtros: FiltrosSessoes = {}) {
  return prisma.studySession.findMany({
    where: {
      userId,
      trackId: filtros.trackId,
      startedAt: {
        gte: filtros.de ? new Date(filtros.de) : undefined,
        lte: filtros.ate ? new Date(filtros.ate) : undefined,
      },
    },
    orderBy: { startedAt: "desc" },
    include: {
      track: { select: { id: true, title: true, color: true } },
      topic: { select: { id: true, title: true } },
    },
  });
}

export async function resumoDeEstudo(userId: string) {
  const agora = new Date();
  const inicioDoDia = new Date(agora.getFullYear(), agora.getMonth(), agora.getDate());
  const inicioDaSemana = new Date(inicioDoDia);
  inicioDaSemana.setDate(inicioDaSemana.getDate() - inicioDaSemana.getDay());
  const inicioDoMes = new Date(agora.getFullYear(), agora.getMonth(), 1);

  const [hoje, semana, mes, total] = await Promise.all([
    prisma.studySession.aggregate({
      where: { userId, startedAt: { gte: inicioDoDia } },
      _sum: { durationSeconds: true },
    }),
    prisma.studySession.aggregate({
      where: { userId, startedAt: { gte: inicioDaSemana } },
      _sum: { durationSeconds: true },
    }),
    prisma.studySession.aggregate({
      where: { userId, startedAt: { gte: inicioDoMes } },
      _sum: { durationSeconds: true },
    }),
    prisma.studySession.aggregate({
      where: { userId },
      _sum: { durationSeconds: true },
    }),
  ]);

  return {
    hojeSegundos: hoje._sum.durationSeconds ?? 0,
    semanaSegundos: semana._sum.durationSeconds ?? 0,
    mesSegundos: mes._sum.durationSeconds ?? 0,
    totalSegundos: total._sum.durationSeconds ?? 0,
  };
}
