import { prisma } from "@/lib/prisma";
import { calcularStreak, calcularTaxaRetencao, chaveDoDia } from "@/lib/growth/metrics";

// Verifica todas as conquistas que a pessoa ainda não tem e concede as que já
// foram alcançadas. Chamada depois de qualquer ação que possa desbloquear
// alguma (registrar sessão, revisar cartão, terminar simulado, concluir
// tópico) — ver os pontos de chamada em tracks/actions.ts, srs/actions.ts e
// quizzes/actions.ts. Recalcula tudo do zero a cada chamada em vez de manter
// contadores incrementais: no volume de dados de uma pessoa só (não é
// multiusuário em escala), isso é simples e nunca fica dessincronizado.
export async function verificarConquistas(userId: string) {
  const [ja, todas] = await Promise.all([
    prisma.userAchievement.findMany({ where: { userId }, select: { achievement: { select: { key: true } } } }),
    prisma.achievement.findMany(),
  ]);
  const chavesJaConcedidas = new Set(ja.map((u) => u.achievement.key));
  const pendentes = todas.filter((a) => !chavesJaConcedidas.has(a.key));
  if (pendentes.length === 0) return [];

  const [
    totalSessoes,
    somaDuracao,
    sessoesParaStreak,
    topicosDominados,
    questoesRespondidas,
    melhorSimulado,
    cartoes,
    trilhas,
  ] = await Promise.all([
    prisma.studySession.count({ where: { userId } }),
    prisma.studySession.aggregate({ where: { userId }, _sum: { durationSeconds: true } }),
    prisma.studySession.findMany({ where: { userId }, select: { startedAt: true } }),
    prisma.topic.count({ where: { status: "DOMINADO", module: { axis: { track: { userId } } } } }),
    prisma.questionAttempt.count({ where: { userId } }),
    prisma.quiz.aggregate({
      where: { userId, finishedAt: { not: null } },
      _max: { scorePercent: true },
    }),
    prisma.reviewCard.findMany({ where: { userId }, select: { reps: true, lapses: true } }),
    prisma.track.findMany({
      where: { userId },
      select: {
        axes: { select: { modules: { select: { topics: { select: { status: true } } } } } },
      },
    }),
  ]);

  const streak = calcularStreak(sessoesParaStreak.map((s) => chaveDoDia(s.startedAt)));
  const horasTotais = (somaDuracao._sum.durationSeconds ?? 0) / 3600;
  const revisoesFeitas = cartoes.reduce((soma, c) => soma + c.reps, 0);
  const taxaRetencao = calcularTaxaRetencao(cartoes);
  const trilhasConcluidas = trilhas.filter((t) => {
    const topicos = t.axes.flatMap((eixo) => eixo.modules.flatMap((m) => m.topics));
    return topicos.length > 0 && topicos.every((tp) => tp.status === "CONCLUIDO" || tp.status === "DOMINADO");
  }).length;

  const concedidas: Array<{ key: string; title: string; description: string; iconSvg: string }> = [];

  for (const conquista of pendentes) {
    const criterio = conquista.criteria as
      | { tipo: "primeira_sessao" }
      | { tipo: "streak"; dias: number }
      | { tipo: "horas_totais"; horas: number }
      | { tipo: "topicos_dominados"; quantidade: number }
      | { tipo: "questoes_respondidas"; quantidade: number }
      | { tipo: "nota_simulado"; percentual: number }
      | { tipo: "trilhas_concluidas"; quantidade: number }
      | { tipo: "revisoes_feitas"; quantidade: number }
      | { tipo: "retencao_minima"; percentual: number; revisoesMinimas: number };

    const alcancada = (() => {
      switch (criterio.tipo) {
        case "primeira_sessao":
          return totalSessoes >= 1;
        case "streak":
          return streak.recorde >= criterio.dias;
        case "horas_totais":
          return horasTotais >= criterio.horas;
        case "topicos_dominados":
          return topicosDominados >= criterio.quantidade;
        case "questoes_respondidas":
          return questoesRespondidas >= criterio.quantidade;
        case "nota_simulado":
          return (melhorSimulado._max.scorePercent ?? 0) >= criterio.percentual;
        case "trilhas_concluidas":
          return trilhasConcluidas >= criterio.quantidade;
        case "revisoes_feitas":
          return revisoesFeitas >= criterio.quantidade;
        case "retencao_minima":
          return (
            revisoesFeitas >= criterio.revisoesMinimas &&
            taxaRetencao !== null &&
            taxaRetencao >= criterio.percentual
          );
        default:
          return false;
      }
    })();

    if (alcancada) {
      concedidas.push({
        key: conquista.key,
        title: conquista.title,
        description: conquista.description,
        iconSvg: conquista.iconSvg,
      });
    }
  }

  if (concedidas.length > 0) {
    await prisma.userAchievement.createMany({
      data: concedidas.map((c) => ({
        userId,
        achievementId: todas.find((a) => a.key === c.key)!.id,
      })),
      skipDuplicates: true,
    });
  }

  return concedidas;
}

export async function listarConquistas(userId: string) {
  const [todas, conquistadas] = await Promise.all([
    prisma.achievement.findMany({ orderBy: { title: "asc" } }),
    prisma.userAchievement.findMany({ where: { userId }, select: { achievementId: true, earnedAt: true } }),
  ]);

  const mapaConquistadas = new Map(conquistadas.map((c) => [c.achievementId, c.earnedAt]));

  return todas
    .map((a) => ({
      id: a.id,
      key: a.key,
      title: a.title,
      description: a.description,
      iconSvg: a.iconSvg,
      earnedAt: mapaConquistadas.get(a.id) ?? null,
    }))
    .sort((a, b) => {
      if (!!a.earnedAt === !!b.earnedAt) return 0;
      return a.earnedAt ? -1 : 1;
    });
}

export async function linhaDoTempoDeConquistas(userId: string) {
  const conquistadas = await prisma.userAchievement.findMany({
    where: { userId },
    orderBy: { earnedAt: "desc" },
    include: { achievement: true },
  });

  return conquistadas.map((c) => ({
    id: c.id,
    earnedAt: c.earnedAt,
    key: c.achievement.key,
    title: c.achievement.title,
    description: c.achievement.description,
    iconSvg: c.achievement.iconSvg,
  }));
}
