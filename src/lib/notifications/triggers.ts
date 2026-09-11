import type { TipoNotificacao } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { sendTransactionalEmail, buildNotificationEmailHtml } from "@/lib/email";
import { criarNotificacao } from "@/lib/notifications/service";
import { listarFilaDeRevisao } from "@/lib/srs/service";
import { listarMetas } from "@/lib/planning/service";
import { calcularRiscoDeMeta } from "@/lib/notifications/metrics";

function obterUrlBase(): string {
  return process.env.AUTH_URL ?? "http://localhost:3000";
}

// Cria a notificação no(s) canal(is) que a pessoa deixou ligado — uma linha
// por canal (channel é singular no schema), nunca mais de uma por chamada
// por canal. Sem isso, quem chama teria que se preocupar com granularidade
// de canal toda vez; aqui vira só "app" e "email" como dois booleans.
async function notificar(
  userId: string,
  email: string,
  tipo: TipoNotificacao,
  conteudo: { title: string; body: string; url?: string },
  preferencias: { app: boolean; email: boolean }
) {
  if (preferencias.app) {
    await criarNotificacao(userId, { type: tipo, channel: "APP", title: conteudo.title, body: conteudo.body });
  }
  if (preferencias.email) {
    const resultado = await sendTransactionalEmail({
      to: email,
      subject: conteudo.title,
      html: buildNotificationEmailHtml(conteudo.title, conteudo.body, conteudo.url),
    });
    if (resultado.sent) {
      await criarNotificacao(userId, { type: tipo, channel: "EMAIL", title: conteudo.title, body: conteudo.body });
    }
  }
}

function formatarHora(data: Date): string {
  return data.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit", timeZone: "America/Sao_Paulo" });
}

// Roda uma vez por dia (ver api/cron/notificacoes-diarias) para uma pessoa:
// revisão pendente, meta em risco e um resumo dos blocos de estudo do dia.
// Consolidado num único cron em vez de três, para não multiplicar o número
// de tarefas agendadas (ver DECISOES.md sobre o limite do plano gratuito da
// Vercel) — os três tipos de aviso não têm nenhuma urgência de minuto a
// minuto que justificasse rodar mais de uma vez por dia.
export async function verificarNotificacoesDiarias(userId: string) {
  const usuario = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      email: true,
      notifyReviewDueApp: true,
      notifyReviewDueEmail: true,
      notifyGoalAtRiskApp: true,
      notifyGoalAtRiskEmail: true,
      notifyStudyReminderApp: true,
      notifyStudyReminderEmail: true,
    },
  });
  if (!usuario) return;

  const urlBase = obterUrlBase();
  const hoje = new Date();
  const inicioDoDia = new Date(hoje.getFullYear(), hoje.getMonth(), hoje.getDate());
  const fimDoDia = new Date(inicioDoDia);
  fimDoDia.setDate(fimDoDia.getDate() + 1);

  // Revisão pendente
  if (usuario.notifyReviewDueApp || usuario.notifyReviewDueEmail) {
    const fila = await listarFilaDeRevisao(userId, hoje);
    if (fila.length > 0) {
      await notificar(
        userId,
        usuario.email,
        "REVISAO_PENDENTE",
        {
          title: "Você tem revisões pendentes",
          body: `${fila.length} ${fila.length === 1 ? "cartão está" : "cartões estão"} esperando revisão hoje.`,
          url: `${urlBase}/revisao`,
        },
        { app: usuario.notifyReviewDueApp, email: usuario.notifyReviewDueEmail }
      );
    }
  }

  // Meta em risco
  if (usuario.notifyGoalAtRiskApp || usuario.notifyGoalAtRiskEmail) {
    const metas = await listarMetas(userId);
    for (const meta of metas) {
      const risco = calcularRiscoDeMeta(meta, hoje);
      if (!risco.emRisco) continue;

      await notificar(
        userId,
        usuario.email,
        "META_EM_RISCO",
        {
          title: "Uma meta sua está em risco",
          body: `${meta.track ? `A meta de ${meta.track.title}` : "Sua meta"} está em ${risco.percentualAlcancado}% — no ritmo atual, dificilmente vai bater até o prazo.`,
          url: `${urlBase}/metas`,
        },
        { app: usuario.notifyGoalAtRiskApp, email: usuario.notifyGoalAtRiskEmail }
      );
    }
  }

  // Hora de estudar (resumo dos blocos de hoje)
  if (usuario.notifyStudyReminderApp || usuario.notifyStudyReminderEmail) {
    const blocosHoje = await prisma.calendarEvent.findMany({
      where: { userId, start: { gte: inicioDoDia, lt: fimDoDia }, concluido: false },
      orderBy: { start: "asc" },
    });
    if (blocosHoje.length > 0) {
      const primeiro = blocosHoje[0];
      await notificar(
        userId,
        usuario.email,
        "HORA_DE_ESTUDAR",
        {
          title: "Seus blocos de estudo de hoje",
          body:
            blocosHoje.length === 1
              ? `Você tem 1 bloco de estudo hoje, às ${formatarHora(primeiro.start)}: ${primeiro.title}.`
              : `Você tem ${blocosHoje.length} blocos de estudo hoje, o primeiro às ${formatarHora(primeiro.start)}.`,
          url: `${urlBase}/calendario`,
        },
        { app: usuario.notifyStudyReminderApp, email: usuario.notifyStudyReminderEmail }
      );
    }
  }
}

export async function verificarNotificacoesDiariasParaTodos() {
  const usuarios = await prisma.user.findMany({
    where: {
      OR: [
        { notifyReviewDueApp: true },
        { notifyReviewDueEmail: true },
        { notifyGoalAtRiskApp: true },
        { notifyGoalAtRiskEmail: true },
        { notifyStudyReminderApp: true },
        { notifyStudyReminderEmail: true },
      ],
    },
    select: { id: true },
  });

  const resultados = await Promise.allSettled(usuarios.map((u) => verificarNotificacoesDiarias(u.id)));
  const falhas = resultados.filter((r) => r.status === "rejected").length;
  return { totalUsuarios: usuarios.length, falhas };
}
