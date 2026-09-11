import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { calcularStreak, calcularTaxaRetencao, compararSemanas, chaveDoDia } from "@/lib/growth/metrics";
import { horasPorMateria, distribuicaoPorTipoAtividade } from "@/lib/growth/service";
import { criarNotificacao } from "@/lib/notifications/service";
import { sendTransactionalEmail, buildNotificationEmailHtml } from "@/lib/email";

function inicioDoDia(data: Date) {
  return new Date(data.getFullYear(), data.getMonth(), data.getDate());
}

function inicioDaSemana(data: Date) {
  const dia = inicioDoDia(data);
  dia.setDate(dia.getDate() - dia.getDay());
  return dia;
}

function somarDias(data: Date, dias: number) {
  const nova = new Date(data);
  nova.setDate(nova.getDate() + dias);
  return nova;
}

export interface DadosRelatorioSemanal {
  segundosEstudados: number;
  segundosSemanaAnterior: number;
  variacaoPercentual: number | null;
  topicosDominados: number;
  questoesRespondidas: number;
  acertoPercentual: number | null;
  streakAtual: number;
  streakRecorde: number;
  taxaRetencao: number | null;
  horasPorMateria: Array<{ trackId: string; titulo: string; cor: string; segundos: number }>;
  distribuicaoAtividade: Array<{ tipo: string; rotulo: string; segundos: number }>;
  sugestoes: string[];
}

// Gera (e persiste) o relatório da semana que termina em `weekStart` + 6 dias.
// Chamado pelo cron semanal (api/cron/relatorio-semanal) e, sob demanda, pela
// própria pessoa ao abrir a página de relatórios de uma semana ainda não
// fechada — nesse caso o relatório é recalculado (upsert) até a semana
// realmente terminar, para não mostrar um "congelado" no meio da semana.
export async function gerarRelatorioSemanal(userId: string, weekStart: Date): Promise<DadosRelatorioSemanal> {
  const inicio = inicioDaSemana(weekStart);
  const fim = somarDias(inicio, 7);
  const inicioAnterior = somarDias(inicio, -7);

  const [
    somaAtual,
    somaAnterior,
    topicosDominados,
    tentativas,
    sessoesParaStreak,
    cartoes,
    materias,
    distribuicao,
  ] = await Promise.all([
    prisma.studySession.aggregate({
      where: { userId, startedAt: { gte: inicio, lt: fim } },
      _sum: { durationSeconds: true },
    }),
    prisma.studySession.aggregate({
      where: { userId, startedAt: { gte: inicioAnterior, lt: inicio } },
      _sum: { durationSeconds: true },
    }),
    prisma.topic.count({
      where: {
        status: "DOMINADO",
        completedAt: { gte: inicio, lt: fim },
        module: { axis: { track: { userId } } },
      },
    }),
    prisma.questionAttempt.findMany({
      where: { userId, answeredAt: { gte: inicio, lt: fim } },
      select: { isCorrect: true },
    }),
    prisma.studySession.findMany({ where: { userId }, select: { startedAt: true } }),
    prisma.reviewCard.findMany({
      where: { userId, lastReviewAt: { gte: inicio, lt: fim } },
      select: { reps: true, lapses: true },
    }),
    horasPorMateria(userId, 7),
    distribuicaoPorTipoAtividade(userId, 7),
  ]);

  const segundosEstudados = somaAtual._sum.durationSeconds ?? 0;
  const segundosSemanaAnterior = somaAnterior._sum.durationSeconds ?? 0;
  const { variacaoPercentual } = compararSemanas(segundosEstudados, segundosSemanaAnterior);
  const questoesRespondidas = tentativas.length;
  const acertoPercentual =
    questoesRespondidas > 0
      ? Math.round((tentativas.filter((t) => t.isCorrect).length / questoesRespondidas) * 100)
      : null;
  const streak = calcularStreak(sessoesParaStreak.map((s) => chaveDoDia(s.startedAt)), fim);
  const taxaRetencao = calcularTaxaRetencao(cartoes);

  const sugestoes: string[] = [];
  if (segundosEstudados === 0) {
    sugestoes.push("Você não registrou nenhuma sessão de estudo essa semana — que tal começar pequeno amanhã?");
  } else if (variacaoPercentual !== null && variacaoPercentual < -20) {
    sugestoes.push("Seu tempo de estudo caiu bastante em relação à semana passada. Vale rever sua agenda de blocos.");
  }
  if (taxaRetencao !== null && taxaRetencao < 70) {
    sugestoes.push("Sua retenção nas revisões está abaixo de 70% — considere revisar com mais frequência.");
  }
  if (questoesRespondidas === 0 && segundosEstudados > 0) {
    sugestoes.push("Você estudou mas não praticou com questões essa semana — praticar ajuda a fixar o conteúdo.");
  }
  if (sugestoes.length === 0) {
    sugestoes.push("Bom ritmo essa semana. Continue assim.");
  }

  const dados: DadosRelatorioSemanal = {
    segundosEstudados,
    segundosSemanaAnterior,
    variacaoPercentual,
    topicosDominados,
    questoesRespondidas,
    acertoPercentual,
    streakAtual: streak.atual,
    streakRecorde: streak.recorde,
    taxaRetencao,
    horasPorMateria: materias,
    distribuicaoAtividade: distribuicao,
    sugestoes,
  };

  await prisma.weeklyReport.upsert({
    where: { userId_weekStart: { userId, weekStart: inicio } },
    update: { data: dados as unknown as Prisma.InputJsonValue },
    create: { userId, weekStart: inicio, data: dados as unknown as Prisma.InputJsonValue },
  });

  return dados;
}

export async function obterOuGerarRelatorio(userId: string, weekStart: Date) {
  const inicio = inicioDaSemana(weekStart);
  const existente = await prisma.weeklyReport.findUnique({
    where: { userId_weekStart: { userId, weekStart: inicio } },
  });

  const semanaJaTerminou = somarDias(inicio, 7) <= new Date();
  if (existente && semanaJaTerminou) {
    return { weekStart: inicio, data: existente.data as unknown as DadosRelatorioSemanal, generatedAt: existente.generatedAt };
  }

  const dados = await gerarRelatorioSemanal(userId, inicio);
  return { weekStart: inicio, data: dados, generatedAt: new Date() };
}

export async function listarRelatoriosDisponiveis(userId: string) {
  return prisma.weeklyReport.findMany({
    where: { userId },
    orderBy: { weekStart: "desc" },
    select: { weekStart: true, generatedAt: true },
  });
}

// O relatório em si (visível em /relatorios) não tem um interruptor próprio
// de "app" — só de e-mail (ver User.notifyWeeklyReportEmail) — então é
// gerado para todas as pessoas, e a notificação dentro do site também
// aparece pra todas; o e-mail só sai pra quem ligou essa preferência.
async function notificarRelatorioSemanal(userId: string, email: string, dados: DadosRelatorioSemanal) {
  const urlBase = process.env.AUTH_URL ?? "http://localhost:3000";
  const titulo = "Seu relatório semanal está pronto";
  const corpo = `Você estudou ${Math.round(dados.segundosEstudados / 60)} minutos essa semana. Veja o resumo completo e as sugestões para a próxima.`;

  await criarNotificacao(userId, { type: "RELATORIO_SEMANAL", channel: "APP", title: titulo, body: corpo });

  const preferencias = await prisma.user.findUnique({ where: { id: userId }, select: { notifyWeeklyReportEmail: true } });
  if (preferencias?.notifyWeeklyReportEmail) {
    const resultado = await sendTransactionalEmail({
      to: email,
      subject: titulo,
      html: buildNotificationEmailHtml(titulo, corpo, `${urlBase}/relatorios`),
    });
    if (resultado.sent) {
      await criarNotificacao(userId, { type: "RELATORIO_SEMANAL", channel: "EMAIL", title: titulo, body: corpo });
    }
  }
}

export async function gerarRelatoriosDaSemanaParaTodos(weekStart: Date) {
  const usuarios = await prisma.user.findMany({ select: { id: true, email: true } });

  const resultados = await Promise.allSettled(
    usuarios.map(async (u) => {
      const dados = await gerarRelatorioSemanal(u.id, weekStart);
      await notificarRelatorioSemanal(u.id, u.email, dados);
    })
  );

  const falhas = resultados.filter((r) => r.status === "rejected").length;
  return { totalUsuarios: usuarios.length, falhas };
}
