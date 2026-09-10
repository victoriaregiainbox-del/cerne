import { prisma } from "@/lib/prisma";
import { garantirCartaoDeFlashcard } from "@/lib/srs/service";

class ErroPermissao extends Error {
  constructor(mensagem = "Você não tem acesso a este recurso.") {
    super(mensagem);
    this.name = "ErroPermissao";
  }
}

export { ErroPermissao };

async function garantirDonaDaTrilha(userId: string, trackId: string) {
  const trilha = await prisma.track.findFirst({ where: { id: trackId, userId }, select: { id: true } });
  if (!trilha) throw new ErroPermissao();
}

async function garantirDonaDoBaralho(userId: string, deckId: string) {
  const baralho = await prisma.deck.findFirst({
    where: { id: deckId, track: { userId } },
    select: { id: true, trackId: true },
  });
  if (!baralho) throw new ErroPermissao();
  return baralho;
}

export async function listarBaralhosDaTrilha(userId: string, trackId: string) {
  await garantirDonaDaTrilha(userId, trackId);

  const baralhos = await prisma.deck.findMany({
    where: { trackId },
    orderBy: { createdAt: "asc" },
    include: {
      flashcards: {
        include: { reviewCards: { select: { state: true, lapses: true, reps: true } } },
      },
      module: { select: { title: true } },
    },
  });

  return baralhos.map((baralho) => {
    const totalCartoes = baralho.flashcards.length;
    const revisados = baralho.flashcards.filter((f) => f.reviewCards[0]?.reps).length;
    const totalLapsos = baralho.flashcards.reduce((soma, f) => soma + (f.reviewCards[0]?.lapses ?? 0), 0);
    const totalReps = baralho.flashcards.reduce((soma, f) => soma + (f.reviewCards[0]?.reps ?? 0), 0);
    // Retenção aproximada: proporção de revisões que NÃO viraram lapso,
    // considerando o histórico atual dos cartões (não é a curva completa
    // de acerto ao longo do tempo, só um retrato do estado agora).
    const retencao = totalReps > 0 ? Math.round(((totalReps - totalLapsos) / totalReps) * 100) : null;

    return {
      id: baralho.id,
      titulo: baralho.title,
      moduloTitulo: baralho.module?.title ?? null,
      totalCartoes,
      revisados,
      retencao,
    };
  });
}

export async function criarBaralho(userId: string, trackId: string, dados: { titulo: string; moduleId?: string }) {
  await garantirDonaDaTrilha(userId, trackId);
  return prisma.deck.create({
    data: { trackId, title: dados.titulo, moduleId: dados.moduleId },
  });
}

export async function removerBaralho(userId: string, deckId: string) {
  await garantirDonaDoBaralho(userId, deckId);
  await prisma.deck.delete({ where: { id: deckId } });
}

export async function listarFlashcardsDoBaralho(userId: string, deckId: string) {
  await garantirDonaDoBaralho(userId, deckId);
  return prisma.flashcard.findMany({
    where: { deckId },
    orderBy: { createdAt: "asc" },
    include: { reviewCards: { select: { due: true, state: true, reps: true, lapses: true } } },
  });
}

interface DadosFlashcard {
  tipo: "BASICO" | "CLOZE" | "IMAGEM" | "CODIGO";
  frente: string;
  verso: string;
  linguagemCodigo?: string;
  urlImagem?: string;
}

export async function criarFlashcard(userId: string, deckId: string, dados: DadosFlashcard) {
  await garantirDonaDoBaralho(userId, deckId);

  const flashcard = await prisma.flashcard.create({
    data: {
      deckId,
      type: dados.tipo,
      front: dados.frente,
      back: dados.verso,
      codeLanguage: dados.linguagemCodigo,
      imageUrl: dados.urlImagem,
    },
  });

  // Todo flashcard já nasce agendado pra revisão — diferente de um
  // tópico, que só entra na fila quando a pessoa marca como aprendido.
  await garantirCartaoDeFlashcard(userId, flashcard.id);

  return flashcard;
}

export async function atualizarFlashcard(userId: string, flashcardId: string, dados: Partial<DadosFlashcard>) {
  const flashcard = await prisma.flashcard.findFirst({
    where: { id: flashcardId, deck: { track: { userId } } },
    select: { id: true },
  });
  if (!flashcard) throw new ErroPermissao();

  return prisma.flashcard.update({
    where: { id: flashcardId },
    data: {
      type: dados.tipo,
      front: dados.frente,
      back: dados.verso,
      codeLanguage: dados.linguagemCodigo,
      imageUrl: dados.urlImagem,
    },
  });
}

export async function removerFlashcard(userId: string, flashcardId: string) {
  const flashcard = await prisma.flashcard.findFirst({
    where: { id: flashcardId, deck: { track: { userId } } },
    select: { id: true },
  });
  if (!flashcard) throw new ErroPermissao();
  await prisma.flashcard.delete({ where: { id: flashcardId } });
}
