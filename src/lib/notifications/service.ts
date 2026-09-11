import type { CanalNotificacao, TipoNotificacao } from "@prisma/client";

import { prisma } from "@/lib/prisma";

class ErroPermissao extends Error {
  constructor(mensagem = "Você não tem acesso a este recurso.") {
    super(mensagem);
    this.name = "ErroPermissao";
  }
}

export { ErroPermissao };

export async function criarNotificacao(
  userId: string,
  dados: { type: TipoNotificacao; channel: CanalNotificacao; title: string; body: string }
) {
  return prisma.notification.create({
    data: {
      userId,
      type: dados.type,
      channel: dados.channel,
      title: dados.title,
      body: dados.body,
    },
  });
}

// Só as notificações do canal APP entram no sino — as de canal EMAIL são só
// um registro de "isso foi enviado por e-mail nesse dia", não algo pra
// aparecer de novo dentro do próprio site.
export async function listarNotificacoesApp(userId: string, limite = 20) {
  return prisma.notification.findMany({
    where: { userId, channel: "APP" },
    orderBy: { createdAt: "desc" },
    take: limite,
  });
}

export async function contarNaoLidas(userId: string): Promise<number> {
  return prisma.notification.count({ where: { userId, channel: "APP", read: false } });
}

export async function marcarComoLida(userId: string, notificationId: string) {
  const notificacao = await prisma.notification.findFirst({ where: { id: notificationId, userId } });
  if (!notificacao) throw new ErroPermissao();
  return prisma.notification.update({ where: { id: notificationId }, data: { read: true } });
}

export async function marcarTodasComoLidas(userId: string) {
  await prisma.notification.updateMany({ where: { userId, channel: "APP", read: false }, data: { read: true } });
}

// ---------------------------------------------------------------------
// Preferências (campos já existem em User desde a Fase 1 — só faltava a
// leitura/escrita deles).
// ---------------------------------------------------------------------

export type CampoPreferenciaNotificacao =
  | "notifyStudyReminderApp"
  | "notifyStudyReminderEmail"
  | "notifyReviewDueApp"
  | "notifyReviewDueEmail"
  | "notifyGoalAtRiskApp"
  | "notifyGoalAtRiskEmail"
  | "notifyWeeklyReportEmail";

export async function obterPreferenciasNotificacao(userId: string) {
  const usuario = await prisma.user.findUnique({
    where: { id: userId },
    select: {
      notifyStudyReminderApp: true,
      notifyStudyReminderEmail: true,
      notifyReviewDueApp: true,
      notifyReviewDueEmail: true,
      notifyGoalAtRiskApp: true,
      notifyGoalAtRiskEmail: true,
      notifyWeeklyReportEmail: true,
    },
  });
  if (!usuario) throw new ErroPermissao();
  return usuario;
}

export async function atualizarPreferenciasNotificacao(
  userId: string,
  dados: Partial<Record<CampoPreferenciaNotificacao, boolean>>
) {
  return prisma.user.update({ where: { id: userId }, data: dados });
}
