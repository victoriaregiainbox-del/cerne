import { prisma } from "@/lib/prisma";
import { cartaoNovo, revisarCartao as aplicarRevisao, type NotaRevisao } from "@/lib/srs/fsrs";

// Garante que um tópico dominado/concluído entre na rotina de revisão
// espaçada — chamado a partir de tracks/service.ts sempre que o status de
// um tópico muda para um desses dois. Idempotente: se o cartão já existe,
// não mexe nele (não queremos resetar o progresso de revisão só porque a
// pessoa reafirmou o status).
export async function garantirCartaoDeTopico(userId: string, topicId: string) {
  const existente = await prisma.reviewCard.findFirst({ where: { userId, topicId } });
  if (existente) return existente;

  const novo = cartaoNovo();
  return prisma.reviewCard.create({
    data: {
      userId,
      topicId,
      due: novo.due,
      stability: novo.stability,
      difficulty: novo.difficulty,
      scheduledDays: novo.scheduledDays,
      learningSteps: novo.learningSteps,
      reps: novo.reps,
      lapses: novo.lapses,
      state: novo.state,
    },
  });
}

export async function garantirCartaoDeFlashcard(userId: string, flashcardId: string) {
  const existente = await prisma.reviewCard.findFirst({ where: { userId, flashcardId } });
  if (existente) return existente;

  const novo = cartaoNovo();
  return prisma.reviewCard.create({
    data: {
      userId,
      flashcardId,
      due: novo.due,
      stability: novo.stability,
      difficulty: novo.difficulty,
      scheduledDays: novo.scheduledDays,
      learningSteps: novo.learningSteps,
      reps: novo.reps,
      lapses: novo.lapses,
      state: novo.state,
    },
  });
}

export async function listarFilaDeRevisao(userId: string, agora: Date = new Date()) {
  return prisma.reviewCard.findMany({
    where: { userId, due: { lte: agora } },
    orderBy: { due: "asc" },
    include: {
      topic: {
        select: {
          id: true,
          title: true,
          description: true,
          module: { select: { title: true, axis: { select: { track: { select: { id: true, title: true, color: true } } } } } },
        },
      },
      flashcard: {
        select: {
          id: true,
          front: true,
          back: true,
          type: true,
          codeLanguage: true,
          imageUrl: true,
          deck: { select: { title: true, track: { select: { id: true, title: true, color: true } } } },
        },
      },
    },
  });
}

// Quantidade de cartões vencendo em cada um dos próximos `dias` dias —
// alimenta a previsão de carga da fila de revisão.
export async function previsaoDeCarga(userId: string, dias: number = 7) {
  const agora = new Date();
  const fim = new Date(agora);
  fim.setDate(fim.getDate() + dias);

  const cartoes = await prisma.reviewCard.findMany({
    where: { userId, due: { gte: agora, lte: fim } },
    select: { due: true },
  });

  const porDia = new Map<string, number>();
  for (const cartao of cartoes) {
    const chave = cartao.due.toISOString().slice(0, 10);
    porDia.set(chave, (porDia.get(chave) ?? 0) + 1);
  }

  return Array.from({ length: dias }, (_, indice) => {
    const data = new Date(agora);
    data.setDate(data.getDate() + indice);
    const chave = data.toISOString().slice(0, 10);
    return { data: chave, quantidade: porDia.get(chave) ?? 0 };
  });
}

export async function revisarCartaoDeUsuario(userId: string, reviewCardId: string, nota: NotaRevisao) {
  const cartao = await prisma.reviewCard.findFirst({ where: { id: reviewCardId, userId } });
  if (!cartao) throw new Error("Cartão de revisão não encontrado.");

  const atualizado = aplicarRevisao(
    {
      due: cartao.due,
      stability: cartao.stability,
      difficulty: cartao.difficulty,
      scheduledDays: cartao.scheduledDays,
      learningSteps: cartao.learningSteps,
      reps: cartao.reps,
      lapses: cartao.lapses,
      state: cartao.state,
      lastReviewAt: cartao.lastReviewAt,
    },
    nota
  );

  return prisma.reviewCard.update({
    where: { id: reviewCardId },
    data: {
      due: atualizado.due,
      stability: atualizado.stability,
      difficulty: atualizado.difficulty,
      scheduledDays: atualizado.scheduledDays,
      learningSteps: atualizado.learningSteps,
      reps: atualizado.reps,
      lapses: atualizado.lapses,
      state: atualizado.state,
      lastReviewAt: atualizado.lastReviewAt,
    },
  });
}
