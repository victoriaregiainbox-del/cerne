// Busca global (Fase 8 — Acabamento).
//
// Não existe infraestrutura de full-text search no Postgres (sem tsvector,
// sem índice de busca) — construir isso seria desproporcional para um app de
// escala pessoal. Em vez disso, uma busca simples por `contains` (case
// insensitive) em paralelo nas tabelas mais relevantes, sempre restrita aos
// dados da própria usuária (nunca cruza contas).
import { prisma } from "@/lib/prisma";

const LIMITE_POR_CATEGORIA = 8;
const TAMANHO_MINIMO_TERMO = 2;

export interface TrechoDestacado {
  antes: string;
  trecho: string;
  depois: string;
}

export interface ResultadoTrilha {
  id: string;
  titulo: string;
  cor: string;
  snippet: TrechoDestacado;
}

export interface ResultadoTopico {
  id: string;
  titulo: string;
  trackId: string;
  trackTitulo: string;
  moduloTitulo: string;
  snippet: TrechoDestacado;
}

export interface ResultadoAnotacao {
  id: string;
  titulo: string;
  trackId: string | null;
  trackTitulo: string | null;
  topicId: string | null;
  snippet: TrechoDestacado;
}

export interface ResultadoMaterial {
  id: string;
  titulo: string;
  trackId: string;
  trackTitulo: string;
  moduleId: string | null;
  snippet: TrechoDestacado;
}

export interface ResultadoFlashcard {
  id: string;
  trackId: string;
  trackTitulo: string;
  deckId: string;
  deckTitulo: string;
  snippet: TrechoDestacado;
}

export interface ResultadoQuestao {
  id: string;
  trackId: string;
  trackTitulo: string;
  snippet: TrechoDestacado;
}

export interface ResultadoBuscaGlobal {
  trilhas: ResultadoTrilha[];
  topicos: ResultadoTopico[];
  anotacoes: ResultadoAnotacao[];
  materiais: ResultadoMaterial[];
  flashcards: ResultadoFlashcard[];
  questoes: ResultadoQuestao[];
}

const RESULTADO_VAZIO: ResultadoBuscaGlobal = {
  trilhas: [],
  topicos: [],
  anotacoes: [],
  materiais: [],
  flashcards: [],
  questoes: [],
};

// Recorta um trecho do texto em volta da primeira ocorrência do termo, para
// mostrar contexto real do que bateu na busca (não só o título inteiro).
// Quando o termo não aparece no próprio texto (ex.: o campo que bateu foi
// outro), devolve o começo do texto truncado, sem destaque.
export function criarTrecho(texto: string, termo: string, raio = 42): TrechoDestacado {
  const indice = texto.toLowerCase().indexOf(termo.toLowerCase());

  if (indice === -1) {
    const cortado = texto.length > raio * 2 ? `${texto.slice(0, raio * 2).trimEnd()}…` : texto;
    return { antes: cortado, trecho: "", depois: "" };
  }

  const inicio = Math.max(0, indice - raio);
  const fim = Math.min(texto.length, indice + termo.length + raio);

  return {
    antes: (inicio > 0 ? "…" : "") + texto.slice(inicio, indice),
    trecho: texto.slice(indice, indice + termo.length),
    depois: texto.slice(indice + termo.length, fim) + (fim < texto.length ? "…" : ""),
  };
}

function contemTermo(texto: string | null | undefined, termo: string) {
  return !!texto && texto.toLowerCase().includes(termo.toLowerCase());
}

// Para campos onde a busca cobre título e descrição, escolhe qual dos dois
// vira o trecho exibido: o título tem prioridade (é o que a pessoa mais
// reconhece), só cai pra descrição se o termo não estiver no título.
function trechoTituloOuDescricao(titulo: string, descricao: string | null, termo: string) {
  if (contemTermo(titulo, termo) || !descricao) return criarTrecho(titulo, termo);
  return criarTrecho(descricao, termo);
}

export async function buscarGlobal(userId: string, termoBruto: string): Promise<ResultadoBuscaGlobal> {
  const termo = termoBruto.trim();
  if (termo.length < TAMANHO_MINIMO_TERMO) return RESULTADO_VAZIO;

  const filtroTexto = { contains: termo, mode: "insensitive" as const };

  const [tracks, topics, notes, materials, flashcards, questions] = await Promise.all([
    prisma.track.findMany({
      where: { userId, title: filtroTexto },
      select: { id: true, title: true, color: true },
      take: LIMITE_POR_CATEGORIA,
      orderBy: { updatedAt: "desc" },
    }),

    prisma.topic.findMany({
      where: {
        module: { axis: { track: { userId } } },
        OR: [{ title: filtroTexto }, { description: filtroTexto }],
      },
      select: {
        id: true,
        title: true,
        description: true,
        module: { select: { title: true, axis: { select: { track: { select: { id: true, title: true } } } } } },
      },
      take: LIMITE_POR_CATEGORIA,
      orderBy: { title: "asc" },
    }),

    prisma.note.findMany({
      where: { userId, title: filtroTexto },
      select: {
        id: true,
        title: true,
        topicId: true,
        topic: {
          select: { module: { select: { axis: { select: { track: { select: { id: true, title: true } } } } } } },
        },
        track: { select: { id: true, title: true } },
      },
      take: LIMITE_POR_CATEGORIA,
      orderBy: { updatedAt: "desc" },
    }),

    prisma.material.findMany({
      where: {
        AND: [
          { OR: [{ module: { axis: { track: { userId } } } }, { track: { userId } }] },
          { OR: [{ title: filtroTexto }, { description: filtroTexto }] },
        ],
      },
      select: {
        id: true,
        title: true,
        description: true,
        moduleId: true,
        module: { select: { axis: { select: { track: { select: { id: true, title: true } } } } } },
        track: { select: { id: true, title: true } },
      },
      take: LIMITE_POR_CATEGORIA,
      orderBy: { createdAt: "desc" },
    }),

    prisma.flashcard.findMany({
      where: { deck: { track: { userId } }, front: filtroTexto },
      select: {
        id: true,
        front: true,
        deckId: true,
        deck: { select: { title: true, track: { select: { id: true, title: true } } } },
      },
      take: LIMITE_POR_CATEGORIA,
      orderBy: { createdAt: "desc" },
    }),

    prisma.question.findMany({
      where: { track: { userId }, statement: filtroTexto },
      select: { id: true, statement: true, track: { select: { id: true, title: true } } },
      take: LIMITE_POR_CATEGORIA,
      orderBy: { createdAt: "desc" },
    }),
  ]);

  return {
    trilhas: tracks.map((track) => ({
      id: track.id,
      titulo: track.title,
      cor: track.color,
      snippet: criarTrecho(track.title, termo),
    })),

    topicos: topics.map((topic) => ({
      id: topic.id,
      titulo: topic.title,
      trackId: topic.module.axis.track.id,
      trackTitulo: topic.module.axis.track.title,
      moduloTitulo: topic.module.title,
      snippet: trechoTituloOuDescricao(topic.title, topic.description, termo),
    })),

    anotacoes: notes.map((note) => ({
      id: note.id,
      titulo: note.title,
      trackId: note.track?.id ?? note.topic?.module.axis.track.id ?? null,
      trackTitulo: note.track?.title ?? note.topic?.module.axis.track.title ?? null,
      topicId: note.topicId,
      snippet: criarTrecho(note.title, termo),
    })),

    materiais: materials.map((material) => ({
      id: material.id,
      titulo: material.title,
      trackId: material.module?.axis.track.id ?? material.track!.id,
      trackTitulo: material.module?.axis.track.title ?? material.track!.title,
      moduleId: material.moduleId,
      snippet: trechoTituloOuDescricao(material.title, material.description, termo),
    })),

    flashcards: flashcards.map((flashcard) => ({
      id: flashcard.id,
      trackId: flashcard.deck.track.id,
      trackTitulo: flashcard.deck.track.title,
      deckId: flashcard.deckId,
      deckTitulo: flashcard.deck.title,
      snippet: criarTrecho(flashcard.front, termo),
    })),

    questoes: questions.map((question) => ({
      id: question.id,
      trackId: question.track.id,
      trackTitulo: question.track.title,
      snippet: criarTrecho(question.statement, termo),
    })),
  };
}
