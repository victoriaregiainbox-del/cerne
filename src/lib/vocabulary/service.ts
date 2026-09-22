import { prisma } from "@/lib/prisma";
import type { DadosSalvarPalavraVocabulario } from "@/lib/validation/vocabulary";

class ErroPermissao extends Error {
  constructor(mensagem = "Você não tem acesso a este recurso.") {
    super(mensagem);
    this.name = "ErroPermissao";
  }
}

export { ErroPermissao };

export async function listarVocabulario(userId: string) {
  return prisma.vocabularyEntry.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
  });
}

export async function salvarPalavraVocabulario(userId: string, dados: DadosSalvarPalavraVocabulario) {
  return prisma.vocabularyEntry.create({
    data: {
      userId,
      word: dados.word,
      translation: dados.translation,
      sentence: dados.sentence,
    },
  });
}

export async function removerPalavraVocabulario(userId: string, entryId: string) {
  const entrada = await prisma.vocabularyEntry.findFirst({ where: { id: entryId, userId } });
  if (!entrada) throw new ErroPermissao();
  await prisma.vocabularyEntry.delete({ where: { id: entryId } });
}
