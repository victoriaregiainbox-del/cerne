import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import type { DadosCriarAnotacao, DadosAtualizarAnotacao, FiltrosAnotacoes } from "@/lib/validation/notes";

class ErroPermissao extends Error {
  constructor(mensagem = "Você não tem acesso a este recurso.") {
    super(mensagem);
    this.name = "ErroPermissao";
  }
}

export { ErroPermissao };

// ---------------------------------------------------------------------
// Verificação de propriedade
// ---------------------------------------------------------------------

async function garantirDonaDaAnotacao(userId: string, noteId: string) {
  const anotacao = await prisma.note.findFirst({ where: { id: noteId, userId } });
  if (!anotacao) throw new ErroPermissao();
  return anotacao;
}

// Um tópico só pode ser vinculado a uma anotação se pertencer a uma trilha
// da própria pessoa — mesmo padrão de checagem usado em tracks/service.ts.
async function garantirTopicoDaPessoa(userId: string, topicId: string) {
  const topico = await prisma.topic.findFirst({
    where: { id: topicId, module: { axis: { track: { userId } } } },
    select: { id: true },
  });
  if (!topico) throw new ErroPermissao("Esse tópico não pertence a você.");
}

// ---------------------------------------------------------------------
// Leitura
// ---------------------------------------------------------------------

export async function listarAnotacoes(userId: string, filtros?: FiltrosAnotacoes) {
  const where: Prisma.NoteWhereInput = { userId };

  if (filtros?.topicId) {
    where.topicId = filtros.topicId;
  } else if (filtros?.trackId) {
    where.topic = { module: { axis: { trackId: filtros.trackId } } };
  }

  if (filtros?.tag) {
    where.tags = { has: filtros.tag };
  }

  if (filtros?.busca) {
    where.title = { contains: filtros.busca, mode: "insensitive" };
  }

  return prisma.note.findMany({
    where,
    orderBy: { updatedAt: "desc" },
    include: {
      topic: {
        select: {
          id: true,
          title: true,
          module: { select: { id: true, title: true, axis: { select: { id: true, title: true, trackId: true, track: { select: { title: true, color: true } } } } } },
        },
      },
    },
  });
}

export async function obterAnotacao(userId: string, noteId: string) {
  const anotacao = await prisma.note.findFirst({
    where: { id: noteId, userId },
    include: {
      topic: {
        select: {
          id: true,
          title: true,
          module: { select: { id: true, title: true, axis: { select: { id: true, trackId: true } } } },
        },
      },
    },
  });
  if (!anotacao) throw new ErroPermissao("Anotação não encontrada.");
  return anotacao;
}

// Usado pra popular o seletor de "vincular a um tópico" nas telas de
// criação/edição — lista todas as trilhas da pessoa com seus tópicos.
export async function listarTrilhasParaVinculo(userId: string) {
  return prisma.track.findMany({
    where: { userId, status: "ATIVA" },
    orderBy: { title: "asc" },
    select: {
      id: true,
      title: true,
      color: true,
      axes: {
        orderBy: { order: "asc" },
        select: {
          id: true,
          title: true,
          modules: {
            orderBy: { order: "asc" },
            select: {
              id: true,
              title: true,
              topics: {
                where: { parentTopicId: null },
                orderBy: { order: "asc" },
                select: { id: true, title: true },
              },
            },
          },
        },
      },
    },
  });
}

// Todas as tags já usadas pela pessoa, pra alimentar o filtro por tag sem
// exigir que ela digite de cabeça o que já cadastrou antes.
export async function listarTagsUsadas(userId: string): Promise<string[]> {
  const anotacoes = await prisma.note.findMany({ where: { userId }, select: { tags: true } });
  const tags = new Set<string>();
  for (const anotacao of anotacoes) {
    for (const tag of anotacao.tags) tags.add(tag);
  }
  return Array.from(tags).sort((a, b) => a.localeCompare(b, "pt-BR"));
}

// ---------------------------------------------------------------------
// Escrita
// ---------------------------------------------------------------------

export async function criarAnotacao(userId: string, dados: DadosCriarAnotacao) {
  if (dados.topicId) await garantirTopicoDaPessoa(userId, dados.topicId);

  return prisma.note.create({
    data: {
      userId,
      title: dados.titulo,
      contentJson: dados.conteudo as Prisma.InputJsonValue,
      topicId: dados.topicId,
      tags: dados.tags ?? [],
    },
  });
}

export async function atualizarAnotacao(userId: string, noteId: string, dados: DadosAtualizarAnotacao) {
  await garantirDonaDaAnotacao(userId, noteId);
  if (dados.topicId) await garantirTopicoDaPessoa(userId, dados.topicId);

  return prisma.note.update({
    where: { id: noteId },
    data: {
      title: dados.titulo,
      contentJson: dados.conteudo as Prisma.InputJsonValue | undefined,
      topicId: dados.topicId === undefined ? undefined : dados.topicId,
      tags: dados.tags,
    },
  });
}

export async function removerAnotacao(userId: string, noteId: string) {
  await garantirDonaDaAnotacao(userId, noteId);
  await prisma.note.delete({ where: { id: noteId } });
}
