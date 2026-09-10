import type { Prisma } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { nextAvailableTrackColor } from "@/lib/design/track-colors";
import type { CurriculoBlueprint, Modulo, Topico } from "@/lib/curriculum/schema";

type ClienteTransacao = Prisma.TransactionClient;

function slugificarTitulo(titulo: string): string {
  return titulo
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 80);
}

async function proximaCorDisponivel(userId: string): Promise<string> {
  const trilhasAtivas = await prisma.track.findMany({
    where: { userId, status: "ATIVA" },
    select: { color: true },
  });
  return nextAvailableTrackColor(trilhasAtivas.map((t) => t.color));
}

async function slugUnicoParaUsuario(userId: string, tituloBase: string): Promise<string> {
  const base = slugificarTitulo(tituloBase) || "trilha";
  let slug = base;
  let sufixo = 1;

  while (await prisma.track.findUnique({ where: { userId_slug: { userId, slug } } })) {
    sufixo += 1;
    slug = `${base}-${sufixo}`;
  }

  return slug;
}

// Cria os tópicos de um módulo em profundidade (tópico -> subtópicos).
async function criarTopicosRecursivo(
  tx: ClienteTransacao,
  topicos: Topico[],
  moduleId: string,
  parentTopicId: string | null
) {
  let ordem = 0;
  for (const topico of topicos) {
    const criado = await tx.topic.create({
      data: {
        moduleId,
        parentTopicId,
        title: topico.titulo,
        description: topico.descricao,
        order: ordem,
        estimatedMinutes: topico.cargaHorariaMinutos,
      },
    });
    ordem += 1;

    if (topico.subtopicos?.length) {
      await criarTopicosRecursivo(tx, topico.subtopicos, moduleId, criado.id);
    }
  }
}

export interface OpcoesAdocao {
  userId: string;
  blueprint: CurriculoBlueprint;
  origin: "GERADA_IA" | "CURADA";
  curriculumTemplateId?: string;
  // Índices dos eixos que a pessoa escolheu adotar. Se omitido, adota todos
  // — cobre tanto "adotar a trilha inteira" quanto "adotar só alguns
  // blocos".
  indicesEixosSelecionados?: number[];
}

// Materializa um currículo (curado ou gerado por IA) em uma trilha de
// verdade no banco: Track -> Axis -> Module -> Topic, mais objetivos de
// aprendizagem e pré-requisitos entre módulos.
export async function adotarCurriculoComoTrilha(opcoes: OpcoesAdocao) {
  const eixosSelecionados = opcoes.indicesEixosSelecionados
    ? opcoes.blueprint.eixos.filter((_, indice) => opcoes.indicesEixosSelecionados!.includes(indice))
    : opcoes.blueprint.eixos;

  if (eixosSelecionados.length === 0) {
    throw new Error("Selecione pelo menos um eixo para adotar.");
  }

  const [cor, slug] = await Promise.all([
    proximaCorDisponivel(opcoes.userId),
    slugUnicoParaUsuario(opcoes.userId, opcoes.blueprint.titulo),
  ]);

  return prisma.$transaction(async (tx) => {
    const track = await tx.track.create({
      data: {
        userId: opcoes.userId,
        title: opcoes.blueprint.titulo,
        slug,
        description: opcoes.blueprint.descricao,
        color: cor,
        originType: opcoes.origin,
        curriculumTemplateId: opcoes.curriculumTemplateId,
      },
    });

    // Mapa "título do módulo no blueprint" -> id real no banco, usado para
    // resolver os pré-requisitos na segunda passada.
    const idsPorTituloModulo = new Map<string, string>();
    const modulosCriados: { id: string; modulo: Modulo }[] = [];

    for (const [indiceEixo, eixo] of eixosSelecionados.entries()) {
      const axis = await tx.axis.create({
        data: {
          trackId: track.id,
          title: eixo.titulo,
          description: eixo.descricao,
          order: indiceEixo,
        },
      });

      for (const [indiceModulo, modulo] of eixo.modulos.entries()) {
        const moduleRow = await tx.module.create({
          data: {
            axisId: axis.id,
            title: modulo.titulo,
            description: modulo.descricao,
            order: indiceModulo,
            cognitiveLevel: modulo.nivelCognitivo,
            difficulty: modulo.dificuldade,
            estimatedMinutes: modulo.cargaHorariaEstimadaMinutos,
            masteryCriteria: modulo.criterioDominio,
            commonMistakes: modulo.errosComuns,
            exerciseTypes: modulo.tiposExercicio,
            glossary: modulo.glossario,
          },
        });

        idsPorTituloModulo.set(modulo.titulo, moduleRow.id);
        modulosCriados.push({ id: moduleRow.id, modulo });

        await tx.learningObjective.createMany({
          data: modulo.objetivosAprendizagem.map((descricao, indice) => ({
            moduleId: moduleRow.id,
            description: descricao,
            order: indice,
          })),
        });

        await criarTopicosRecursivo(tx, modulo.topicos, moduleRow.id, null);
      }
    }

    // Segunda passada: só agora todos os módulos existem, então dá pra
    // resolver os pré-requisitos com segurança (ignorando qualquer
    // referência a um módulo de um eixo que a pessoa optou por não
    // adotar).
    for (const { id: moduleId, modulo } of modulosCriados) {
      const dependencias = modulo.preRequisitos
        .map((titulo) => idsPorTituloModulo.get(titulo))
        .filter((id): id is string => Boolean(id));

      if (dependencias.length > 0) {
        await tx.modulePrerequisite.createMany({
          data: dependencias.map((prerequisiteModuleId) => ({
            moduleId,
            prerequisiteModuleId,
          })),
        });
      }
    }

    return track;
  }, {
    // O padrão do Prisma (5s) estoura fácil ao materializar um currículo
    // grande: cada eixo/módulo/tópico/objetivo é uma chamada de rede
    // separada ao Postgres, e uma trilha completa pode ter dezenas de
    // módulos e mais de cem tópicos.
    timeout: 30000,
    maxWait: 10000,
  });
}

export interface OpcoesTrilhaVazia {
  userId: string;
  titulo: string;
  descricao?: string;
}

// "Ignorar a sugestão e escrever a própria estrutura do zero": cria a
// trilha sem nenhum eixo/módulo, pronta para a pessoa montar manualmente.
export async function criarTrilhaVazia(opcoes: OpcoesTrilhaVazia) {
  const [cor, slug] = await Promise.all([
    proximaCorDisponivel(opcoes.userId),
    slugUnicoParaUsuario(opcoes.userId, opcoes.titulo),
  ]);

  return prisma.track.create({
    data: {
      userId: opcoes.userId,
      title: opcoes.titulo,
      slug,
      description: opcoes.descricao,
      color: cor,
      originType: "MANUAL",
    },
  });
}
