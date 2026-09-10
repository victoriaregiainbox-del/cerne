import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { encontrarCurriculoCurado } from "./match";
import { CATALOGO_CURADO } from "./catalog";
import { gerarCurriculoComIA, type ProgressoGeracao } from "./generate-with-ai";
import type { CurriculoBlueprint } from "./schema";
import { validarProfundidadeCurriculo } from "./validator";

export type OrigemCurriculo = "CURADA" | "CACHE" | "GERADA_IA";

export interface CurriculoResolvido {
  origem: OrigemCurriculo;
  slug: string;
  titulo: string;
  descricao: string | null;
  blueprint: CurriculoBlueprint;
  pontuacaoQualidade: number | null;
}

function slugificarAssuntoLivre(assuntoLivre: string): string {
  const normalizado = assuntoLivre
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");

  return `ia-${normalizado || "assunto"}`;
}

// Ponto de entrada único do motor de conteúdo: dado o que a pessoa digitou,
// devolve um currículo validado — vindo da biblioteca curada quando o
// assunto bate com algo já revisado à mão, do cache quando essa mesma
// geração por IA já rodou antes, ou gerando de novo via IA como último
// recurso (e só então gastando com a API).
export async function resolverCurriculo(
  assuntoLivre: string,
  opcoes?: { aoProgredir?: (progresso: ProgressoGeracao) => void }
): Promise<CurriculoResolvido> {
  const correspondencia = encontrarCurriculoCurado(
    assuntoLivre,
    CATALOGO_CURADO.map((entrada) => ({
      slug: entrada.slug,
      titulo: entrada.blueprint.titulo,
      aliases: entrada.aliases,
    }))
  );

  if (correspondencia) {
    const entrada = CATALOGO_CURADO.find((item) => item.slug === correspondencia.slug);
    if (!entrada) {
      throw new Error(`Currículo curado "${correspondencia.slug}" não encontrado no catálogo.`);
    }

    const pontuacaoCurada = validarProfundidadeCurriculo(entrada.blueprint).pontuacao;

    const template = await prisma.curriculumTemplate.upsert({
      where: { slug: entrada.slug },
      update: {
        title: entrada.blueprint.titulo,
        description: entrada.blueprint.descricao,
        blueprint: entrada.blueprint as unknown as Prisma.InputJsonValue,
        qualityScore: pontuacaoCurada,
      },
      create: {
        slug: entrada.slug,
        title: entrada.blueprint.titulo,
        description: entrada.blueprint.descricao,
        origin: "CURADA",
        blueprint: entrada.blueprint as unknown as Prisma.InputJsonValue,
        qualityScore: pontuacaoCurada,
      },
    });

    return {
      origem: "CURADA",
      slug: template.slug,
      titulo: template.title,
      descricao: template.description,
      blueprint: entrada.blueprint,
      pontuacaoQualidade: template.qualityScore,
    };
  }

  const slugGerado = slugificarAssuntoLivre(assuntoLivre);
  const existente = await prisma.curriculumTemplate.findUnique({ where: { slug: slugGerado } });

  if (existente) {
    return {
      origem: "CACHE",
      slug: existente.slug,
      titulo: existente.title,
      descricao: existente.description,
      blueprint: existente.blueprint as unknown as CurriculoBlueprint,
      pontuacaoQualidade: existente.qualityScore,
    };
  }

  const relatorio = await gerarCurriculoComIA(assuntoLivre, opcoes?.aoProgredir);

  if (!relatorio.valido || !relatorio.blueprint) {
    throw new Error(
      "Não foi possível gerar uma estrutura de estudo com profundidade suficiente para esse assunto. Tente descrever de forma um pouco mais específica."
    );
  }

  const template = await prisma.curriculumTemplate.create({
    data: {
      slug: slugGerado,
      title: relatorio.blueprint.titulo,
      description: relatorio.blueprint.descricao,
      origin: "GERADA_IA",
      qualityScore: relatorio.pontuacao,
      blueprint: relatorio.blueprint as unknown as Prisma.InputJsonValue,
    },
  });

  return {
    origem: "GERADA_IA",
    slug: template.slug,
    titulo: template.title,
    descricao: template.description,
    blueprint: relatorio.blueprint,
    pontuacaoQualidade: template.qualityScore,
  };
}
