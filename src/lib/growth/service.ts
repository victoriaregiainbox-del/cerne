import { prisma } from "@/lib/prisma";
import {
  calcularStreak,
  calcularTaxaRetencao,
  calcularPrevisaoConclusao,
  compararSemanas,
  chaveDoDia,
} from "@/lib/growth/metrics";

function inicioDoDia(data: Date) {
  return new Date(data.getFullYear(), data.getMonth(), data.getDate());
}

function somarDias(data: Date, dias: number) {
  const nova = new Date(data);
  nova.setDate(nova.getDate() + dias);
  return nova;
}

// ---------------------------------------------------------------------------
// Painel principal (cards de topo)
// ---------------------------------------------------------------------------

export async function estatisticasPrincipais(userId: string) {
  const hoje = new Date();
  const inicioJanela365 = somarDias(inicioDoDia(hoje), -365);

  const [sessoes, cartoes, topicosDominados, semanaAtual, semanaAnterior] = await Promise.all([
    prisma.studySession.findMany({
      where: { userId, startedAt: { gte: inicioJanela365 } },
      select: { startedAt: true },
    }),
    prisma.reviewCard.findMany({ where: { userId }, select: { reps: true, lapses: true } }),
    prisma.topic.count({ where: { status: "DOMINADO", module: { axis: { track: { userId } } } } }),
    prisma.studySession.aggregate({
      where: { userId, startedAt: { gte: somarDias(inicioDoDia(hoje), -6) } },
      _sum: { durationSeconds: true },
    }),
    prisma.studySession.aggregate({
      where: {
        userId,
        startedAt: { gte: somarDias(inicioDoDia(hoje), -13), lt: somarDias(inicioDoDia(hoje), -6) },
      },
      _sum: { durationSeconds: true },
    }),
  ]);

  const diasComAtividade = sessoes.map((s) => chaveDoDia(s.startedAt));
  const streak = calcularStreak(diasComAtividade, hoje);
  const taxaRetencao = calcularTaxaRetencao(cartoes);
  const comparacaoSemanal = compararSemanas(
    semanaAtual._sum.durationSeconds ?? 0,
    semanaAnterior._sum.durationSeconds ?? 0
  );

  return { streak, taxaRetencao, topicosDominados, comparacaoSemanal };
}

// ---------------------------------------------------------------------------
// Previsão de conclusão por trilha ativa
// ---------------------------------------------------------------------------

export async function previsoesDeConclusao(userId: string, janelaDias = 30) {
  const hoje = new Date();
  const trilhas = await prisma.track.findMany({
    where: { userId, status: "ATIVA" },
    select: {
      id: true,
      title: true,
      color: true,
      examDate: true,
      axes: {
        select: {
          modules: {
            select: {
              topics: { select: { status: true, completedAt: true } },
            },
          },
        },
      },
    },
  });

  const inicioJanela = somarDias(inicioDoDia(hoje), -janelaDias);

  return trilhas.map((trilha) => {
    const topicos = trilha.axes.flatMap((eixo) => eixo.modules.flatMap((modulo) => modulo.topics));
    const totalTopicos = topicos.length;
    const topicosConcluidos = topicos.filter(
      (t) => t.status === "CONCLUIDO" || t.status === "DOMINADO"
    ).length;
    const concluidosNaJanela = topicos.filter(
      (t) => t.completedAt && t.completedAt >= inicioJanela
    ).length;

    const previsao = calcularPrevisaoConclusao(
      totalTopicos,
      topicosConcluidos,
      concluidosNaJanela,
      janelaDias,
      hoje
    );

    return {
      trackId: trilha.id,
      titulo: trilha.title,
      cor: trilha.color,
      examDate: trilha.examDate,
      totalTopicos,
      topicosConcluidos,
      ...previsao,
    };
  });
}

// ---------------------------------------------------------------------------
// Mapa de calor anual (dias com estudo nos últimos 365 dias)
// ---------------------------------------------------------------------------

export async function mapaDeCalorAnual(userId: string) {
  const hoje = new Date();
  const inicio = somarDias(inicioDoDia(hoje), -364);

  const sessoes = await prisma.studySession.findMany({
    where: { userId, startedAt: { gte: inicio } },
    select: { startedAt: true, durationSeconds: true },
  });

  const porDia = new Map<string, number>();
  for (const sessao of sessoes) {
    const chave = chaveDoDia(sessao.startedAt);
    porDia.set(chave, (porDia.get(chave) ?? 0) + (sessao.durationSeconds ?? 0));
  }

  return Array.from({ length: 365 }, (_, indice) => {
    const data = somarDias(inicio, indice);
    const chave = chaveDoDia(data);
    return { data: chave, segundos: porDia.get(chave) ?? 0 };
  });
}

// ---------------------------------------------------------------------------
// Gráficos
// ---------------------------------------------------------------------------

export async function horasPorMateria(userId: string, dias = 30) {
  const inicio = somarDias(inicioDoDia(new Date()), -dias);
  const sessoes = await prisma.studySession.findMany({
    where: { userId, startedAt: { gte: inicio } },
    select: { durationSeconds: true, track: { select: { id: true, title: true, color: true } } },
  });

  const porTrilha = new Map<string, { titulo: string; cor: string; segundos: number }>();
  for (const sessao of sessoes) {
    const atual = porTrilha.get(sessao.track.id) ?? {
      titulo: sessao.track.title,
      cor: sessao.track.color,
      segundos: 0,
    };
    atual.segundos += sessao.durationSeconds ?? 0;
    porTrilha.set(sessao.track.id, atual);
  }

  return Array.from(porTrilha.entries())
    .map(([trackId, dados]) => ({ trackId, ...dados }))
    .sort((a, b) => b.segundos - a.segundos);
}

function inicioDaSemana(data: Date) {
  const dia = inicioDoDia(data);
  dia.setDate(dia.getDate() - dia.getDay());
  return dia;
}

export async function evolucaoDeAcerto(userId: string, semanas = 8) {
  const hoje = new Date();
  const inicio = somarDias(inicioDaSemana(hoje), -(semanas - 1) * 7);

  const tentativas = await prisma.questionAttempt.findMany({
    where: { userId, answeredAt: { gte: inicio } },
    select: { answeredAt: true, isCorrect: true },
  });

  const porSemana = new Map<string, { corretas: number; total: number }>();
  for (const tentativa of tentativas) {
    const chave = chaveDoDia(inicioDaSemana(tentativa.answeredAt));
    const atual = porSemana.get(chave) ?? { corretas: 0, total: 0 };
    atual.total += 1;
    if (tentativa.isCorrect) atual.corretas += 1;
    porSemana.set(chave, atual);
  }

  return Array.from({ length: semanas }, (_, indice) => {
    const semana = somarDias(inicio, indice * 7);
    const chave = chaveDoDia(semana);
    const dados = porSemana.get(chave);
    return {
      semana: chave,
      percentualAcerto: dados && dados.total > 0 ? Math.round((dados.corretas / dados.total) * 100) : null,
      totalRespondidas: dados?.total ?? 0,
    };
  });
}

export async function curvaDeRetencao(userId: string, semanas = 8) {
  const hoje = new Date();
  const inicio = somarDias(inicioDaSemana(hoje), -(semanas - 1) * 7);

  const cartoes = await prisma.reviewCard.findMany({
    where: { userId, lastReviewAt: { gte: inicio } },
    select: { lastReviewAt: true, reps: true, lapses: true },
  });

  const porSemana = new Map<string, { reps: number; lapses: number }>();
  for (const cartao of cartoes) {
    if (!cartao.lastReviewAt) continue;
    const chave = chaveDoDia(inicioDaSemana(cartao.lastReviewAt));
    const atual = porSemana.get(chave) ?? { reps: 0, lapses: 0 };
    atual.reps += cartao.reps;
    atual.lapses += cartao.lapses;
    porSemana.set(chave, atual);
  }

  return Array.from({ length: semanas }, (_, indice) => {
    const semana = somarDias(inicio, indice * 7);
    const chave = chaveDoDia(semana);
    const dados = porSemana.get(chave);
    const taxa = dados ? calcularTaxaRetencao([dados]) : null;
    return { semana: chave, taxaRetencao: taxa };
  });
}

const ROTULOS_ATIVIDADE: Record<string, string> = {
  PRATICA: "Prática",
  QUESTAO: "Questões",
  PROJETO: "Projeto",
  LEITURA: "Leitura",
  FLASHCARD: "Flashcards",
};

export async function distribuicaoPorTipoAtividade(userId: string, dias = 30) {
  const inicio = somarDias(inicioDoDia(new Date()), -dias);
  const grupos = await prisma.studySession.groupBy({
    by: ["activityType"],
    where: { userId, startedAt: { gte: inicio } },
    _sum: { durationSeconds: true },
  });

  return grupos
    .map((grupo) => ({
      tipo: grupo.activityType,
      rotulo: ROTULOS_ATIVIDADE[grupo.activityType] ?? grupo.activityType,
      segundos: grupo._sum.durationSeconds ?? 0,
    }))
    .sort((a, b) => b.segundos - a.segundos);
}

export async function comparacaoEntreSemanas(userId: string, semanas = 6) {
  const hoje = new Date();
  const inicio = somarDias(inicioDaSemana(hoje), -(semanas - 1) * 7);

  const sessoes = await prisma.studySession.findMany({
    where: { userId, startedAt: { gte: inicio } },
    select: { startedAt: true, durationSeconds: true },
  });
  const topicosConcluidos = await prisma.topic.findMany({
    where: { completedAt: { gte: inicio }, module: { axis: { track: { userId } } } },
    select: { completedAt: true },
  });

  const segundosPorSemana = new Map<string, number>();
  for (const sessao of sessoes) {
    const chave = chaveDoDia(inicioDaSemana(sessao.startedAt));
    segundosPorSemana.set(chave, (segundosPorSemana.get(chave) ?? 0) + (sessao.durationSeconds ?? 0));
  }
  const topicosPorSemana = new Map<string, number>();
  for (const topico of topicosConcluidos) {
    if (!topico.completedAt) continue;
    const chave = chaveDoDia(inicioDaSemana(topico.completedAt));
    topicosPorSemana.set(chave, (topicosPorSemana.get(chave) ?? 0) + 1);
  }

  return Array.from({ length: semanas }, (_, indice) => {
    const semana = somarDias(inicio, indice * 7);
    const chave = chaveDoDia(semana);
    return {
      semana: chave,
      segundosEstudados: segundosPorSemana.get(chave) ?? 0,
      topicosConcluidos: topicosPorSemana.get(chave) ?? 0,
    };
  });
}
