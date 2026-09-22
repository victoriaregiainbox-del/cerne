import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import type { Idioma, ResultadoTraducaoPalavra, ResultadoTraducaoTexto } from "@/lib/translation/types";

function normalizar(texto: string) {
  return texto.trim().toLowerCase().replace(/\s+/g, " ");
}

export async function obterTraducaoPalavraDoCache(
  texto: string,
  idiomaOrigem: Idioma,
  idiomaDestino: Idioma
): Promise<ResultadoTraducaoPalavra | null> {
  const linha = await prisma.translationCache.findUnique({
    where: {
      sourceText_sourceLang_targetLang_kind: {
        sourceText: normalizar(texto),
        sourceLang: idiomaOrigem,
        targetLang: idiomaDestino,
        kind: "palavra",
      },
    },
  });
  return (linha?.result as unknown as ResultadoTraducaoPalavra) ?? null;
}

export async function salvarTraducaoPalavraNoCache(
  texto: string,
  idiomaOrigem: Idioma,
  idiomaDestino: Idioma,
  resultado: ResultadoTraducaoPalavra
) {
  const sourceText = normalizar(texto);
  await prisma.translationCache.upsert({
    where: {
      sourceText_sourceLang_targetLang_kind: {
        sourceText,
        sourceLang: idiomaOrigem,
        targetLang: idiomaDestino,
        kind: "palavra",
      },
    },
    create: {
      sourceText,
      sourceLang: idiomaOrigem,
      targetLang: idiomaDestino,
      kind: "palavra",
      provider: "claude",
      result: resultado as unknown as Prisma.InputJsonValue,
    },
    update: { result: resultado as unknown as Prisma.InputJsonValue },
  });
}

export async function obterTraducaoTextoDoCache(
  texto: string,
  idiomaOrigem: Idioma,
  idiomaDestino: Idioma
): Promise<ResultadoTraducaoTexto | null> {
  const linha = await prisma.translationCache.findUnique({
    where: {
      sourceText_sourceLang_targetLang_kind: {
        sourceText: normalizar(texto),
        sourceLang: idiomaOrigem,
        targetLang: idiomaDestino,
        kind: "texto",
      },
    },
  });
  return (linha?.result as unknown as ResultadoTraducaoTexto) ?? null;
}

export async function salvarTraducaoTextoNoCache(
  texto: string,
  idiomaOrigem: Idioma,
  idiomaDestino: Idioma,
  resultado: ResultadoTraducaoTexto
) {
  const sourceText = normalizar(texto);
  await prisma.translationCache.upsert({
    where: {
      sourceText_sourceLang_targetLang_kind: {
        sourceText,
        sourceLang: idiomaOrigem,
        targetLang: idiomaDestino,
        kind: "texto",
      },
    },
    create: {
      sourceText,
      sourceLang: idiomaOrigem,
      targetLang: idiomaDestino,
      kind: "texto",
      provider: "google",
      result: resultado as unknown as Prisma.InputJsonValue,
    },
    update: { result: resultado as unknown as Prisma.InputJsonValue },
  });
}
