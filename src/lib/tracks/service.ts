import type { Dificuldade, NivelCognitivo, TipoExercicio } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import { calcularProgressoDosModulos } from "@/lib/tracks/progress";
import { garantirCartaoDeTopico } from "@/lib/srs/service";

class ErroPermissao extends Error {
  constructor(mensagem = "Você não tem acesso a este recurso.") {
    super(mensagem);
    this.name = "ErroPermissao";
  }
}

export { ErroPermissao };

// ---------------------------------------------------------------------
// Leitura
// ---------------------------------------------------------------------

export async function listarTrilhas(userId: string) {
  const trilhas = await prisma.track.findMany({
    where: { userId },
    orderBy: [{ status: "asc" }, { createdAt: "desc" }],
    include: {
      axes: {
        include: { modules: { include: { topics: true } } },
      },
    },
  });

  return trilhas.map((trilha) => ({
    ...trilha,
    progresso: calcularProgressoDosModulos(trilha.axes.flatMap((eixo) => eixo.modules)),
  }));
}

export async function obterTrilhaCompleta(userId: string, trackId: string) {
  const trilha = await prisma.track.findFirst({
    where: { id: trackId, userId },
    include: {
      materials: { orderBy: { createdAt: "desc" } },
      axes: {
        orderBy: { order: "asc" },
        include: {
          modules: {
            orderBy: { order: "asc" },
            include: {
              objectives: { orderBy: { order: "asc" } },
              topics: {
                where: { parentTopicId: null },
                orderBy: { order: "asc" },
                include: { subtopics: { orderBy: { order: "asc" } } },
              },
              prerequisitesOf: { include: { prerequisite: { select: { id: true, title: true } } } },
              materials: { orderBy: { createdAt: "desc" } },
              notes: {
                orderBy: { updatedAt: "desc" },
                select: { id: true, title: true, updatedAt: true, topicId: true, topic: { select: { title: true } } },
              },
            },
          },
        },
      },
    },
  });

  if (!trilha) throw new ErroPermissao("Trilha não encontrada.");
  return trilha;
}

// ---------------------------------------------------------------------
// Verificação de propriedade (toda mutação passa por aqui antes de agir)
// ---------------------------------------------------------------------

async function garantirDonaDaTrilha(userId: string, trackId: string) {
  const trilha = await prisma.track.findFirst({ where: { id: trackId, userId }, select: { id: true } });
  if (!trilha) throw new ErroPermissao();
  return trilha;
}

async function garantirDonaDoEixo(userId: string, axisId: string) {
  const eixo = await prisma.axis.findFirst({
    where: { id: axisId, track: { userId } },
    select: { id: true, trackId: true },
  });
  if (!eixo) throw new ErroPermissao();
  return eixo;
}

async function garantirDonaDoModulo(userId: string, moduleId: string) {
  const modulo = await prisma.module.findFirst({
    where: { id: moduleId, axis: { track: { userId } } },
    select: { id: true, axisId: true },
  });
  if (!modulo) throw new ErroPermissao();
  return modulo;
}

async function garantirDonaDoTopico(userId: string, topicId: string) {
  const topico = await prisma.topic.findFirst({
    where: { id: topicId, module: { axis: { track: { userId } } } },
    select: { id: true, moduleId: true },
  });
  if (!topico) throw new ErroPermissao();
  return topico;
}

// ---------------------------------------------------------------------
// Trilha
// ---------------------------------------------------------------------

export async function atualizarTrilha(
  userId: string,
  trackId: string,
  dados: {
    titulo?: string;
    descricao?: string | null;
    cor?: string;
    nivelAtual?: "FUNDAMENTOS" | "INTERMEDIARIO" | "AVANCADO" | "ESPECIALIZACAO";
    dataProva?: string | null;
    horasSemanais?: number | null;
    status?: "ATIVA" | "ARQUIVADA";
  }
) {
  await garantirDonaDaTrilha(userId, trackId);

  return prisma.track.update({
    where: { id: trackId },
    data: {
      title: dados.titulo,
      description: dados.descricao,
      color: dados.cor,
      currentLevel: dados.nivelAtual,
      examDate: dados.dataProva === undefined ? undefined : dados.dataProva ? new Date(dados.dataProva) : null,
      weeklyHours: dados.horasSemanais,
      status: dados.status,
      archivedAt: dados.status === "ARQUIVADA" ? new Date() : dados.status === "ATIVA" ? null : undefined,
    },
  });
}

export async function excluirTrilha(userId: string, trackId: string) {
  await garantirDonaDaTrilha(userId, trackId);
  await prisma.track.delete({ where: { id: trackId } });
}

// ---------------------------------------------------------------------
// Eixo
// ---------------------------------------------------------------------

export async function criarEixo(
  userId: string,
  trackId: string,
  dados: { titulo: string; descricao?: string }
) {
  await garantirDonaDaTrilha(userId, trackId);
  const ultimo = await prisma.axis.findFirst({ where: { trackId }, orderBy: { order: "desc" } });

  return prisma.axis.create({
    data: {
      trackId,
      title: dados.titulo,
      description: dados.descricao,
      order: (ultimo?.order ?? -1) + 1,
    },
  });
}

export async function atualizarEixo(
  userId: string,
  axisId: string,
  dados: { titulo?: string; descricao?: string | null }
) {
  await garantirDonaDoEixo(userId, axisId);
  return prisma.axis.update({
    where: { id: axisId },
    data: { title: dados.titulo, description: dados.descricao },
  });
}

export async function removerEixo(userId: string, axisId: string) {
  await garantirDonaDoEixo(userId, axisId);
  await prisma.axis.delete({ where: { id: axisId } });
}

export async function reordenarEixos(userId: string, trackId: string, idsEmOrdem: string[]) {
  await garantirDonaDaTrilha(userId, trackId);
  await prisma.$transaction(
    idsEmOrdem.map((id, indice) =>
      prisma.axis.update({ where: { id, trackId }, data: { order: indice } })
    )
  );
}

// ---------------------------------------------------------------------
// Módulo
// ---------------------------------------------------------------------

interface DadosModulo {
  titulo: string;
  descricao?: string;
  nivelCognitivo?: string;
  dificuldade?: string;
  cargaHorariaEstimadaMinutos?: number;
  objetivosAprendizagem?: string[];
  errosComuns?: string[];
  criterioDominio?: string;
  tiposExercicio?: string[];
  glossario?: { termo: string; definicao: string }[];
  preRequisitosIds?: string[];
}

export async function criarModulo(userId: string, axisId: string, dados: DadosModulo) {
  await garantirDonaDoEixo(userId, axisId);
  const ultimo = await prisma.module.findFirst({ where: { axisId }, orderBy: { order: "desc" } });

  const modulo = await prisma.module.create({
    data: {
      axisId,
      title: dados.titulo,
      description: dados.descricao,
      order: (ultimo?.order ?? -1) + 1,
      cognitiveLevel: (dados.nivelCognitivo as NivelCognitivo) ?? "ENTENDER",
      difficulty: (dados.dificuldade as Dificuldade) ?? "BASICO",
      estimatedMinutes: dados.cargaHorariaEstimadaMinutos ?? 60,
      masteryCriteria: dados.criterioDominio ?? "",
      commonMistakes: dados.errosComuns ?? [],
      exerciseTypes: (dados.tiposExercicio as TipoExercicio[]) ?? [],
      glossary: dados.glossario ?? [],
    },
  });

  if (dados.objetivosAprendizagem?.length) {
    await prisma.learningObjective.createMany({
      data: dados.objetivosAprendizagem.map((descricao, indice) => ({
        moduleId: modulo.id,
        description: descricao,
        order: indice,
      })),
    });
  }

  if (dados.preRequisitosIds?.length) {
    await vincularPreRequisitos(userId, modulo.id, dados.preRequisitosIds);
  }

  return modulo;
}

export async function atualizarModulo(userId: string, moduleId: string, dados: Partial<DadosModulo>) {
  await garantirDonaDoModulo(userId, moduleId);

  const modulo = await prisma.module.update({
    where: { id: moduleId },
    data: {
      title: dados.titulo,
      description: dados.descricao,
      cognitiveLevel: dados.nivelCognitivo as NivelCognitivo | undefined,
      difficulty: dados.dificuldade as Dificuldade | undefined,
      estimatedMinutes: dados.cargaHorariaEstimadaMinutos,
      masteryCriteria: dados.criterioDominio,
      commonMistakes: dados.errosComuns,
      exerciseTypes: dados.tiposExercicio as TipoExercicio[] | undefined,
      glossary: dados.glossario,
    },
  });

  if (dados.objetivosAprendizagem) {
    await prisma.learningObjective.deleteMany({ where: { moduleId } });
    if (dados.objetivosAprendizagem.length > 0) {
      await prisma.learningObjective.createMany({
        data: dados.objetivosAprendizagem.map((descricao, indice) => ({
          moduleId,
          description: descricao,
          order: indice,
        })),
      });
    }
  }

  if (dados.preRequisitosIds) {
    await prisma.modulePrerequisite.deleteMany({ where: { moduleId } });
    if (dados.preRequisitosIds.length > 0) {
      await vincularPreRequisitos(userId, moduleId, dados.preRequisitosIds);
    }
  }

  return modulo;
}

async function vincularPreRequisitos(userId: string, moduleId: string, preRequisitosIds: string[]) {
  // Só aceita como pré-requisito um módulo que pertence à mesma trilha da
  // pessoa (não dá pra "importar" pré-requisito de outra trilha ou de
  // outra pessoa).
  const modulo = await prisma.module.findFirst({
    where: { id: moduleId, axis: { track: { userId } } },
    select: { axis: { select: { trackId: true } } },
  });
  if (!modulo) throw new ErroPermissao();

  const validos = await prisma.module.findMany({
    where: {
      id: { in: preRequisitosIds },
      axis: { trackId: modulo.axis.trackId },
      NOT: { id: moduleId },
    },
    select: { id: true },
  });

  if (validos.length > 0) {
    await prisma.modulePrerequisite.createMany({
      data: validos.map((v) => ({ moduleId, prerequisiteModuleId: v.id })),
      skipDuplicates: true,
    });
  }
}

// "Marcar como estudado": só faz sentido (e só aparece na interface) para um
// módulo sem nenhum tópico cadastrado — um módulo com tópicos usa o status de
// cada um deles para o progresso, e esse manual é ignorado nesse caso (ver
// src/lib/tracks/progress.ts).
export async function marcarModuloComoEstudado(userId: string, moduleId: string, estudado: boolean) {
  await garantirDonaDoModulo(userId, moduleId);
  return prisma.module.update({
    where: { id: moduleId },
    data: { manualCompletedAt: estudado ? new Date() : null },
  });
}

export async function removerModulo(userId: string, moduleId: string) {
  await garantirDonaDoModulo(userId, moduleId);
  await prisma.module.delete({ where: { id: moduleId } });
}

export async function reordenarModulos(userId: string, axisId: string, idsEmOrdem: string[]) {
  await garantirDonaDoEixo(userId, axisId);
  await prisma.$transaction(
    idsEmOrdem.map((id, indice) =>
      prisma.module.update({ where: { id, axisId }, data: { order: indice } })
    )
  );
}

// ---------------------------------------------------------------------
// Tópico
// ---------------------------------------------------------------------

export async function criarTopico(
  userId: string,
  moduleId: string,
  dados: { titulo: string; descricao?: string; cargaHorariaMinutos?: number; parentTopicId?: string }
) {
  await garantirDonaDoModulo(userId, moduleId);

  const ultimo = await prisma.topic.findFirst({
    where: { moduleId, parentTopicId: dados.parentTopicId ?? null },
    orderBy: { order: "desc" },
  });

  return prisma.topic.create({
    data: {
      moduleId,
      parentTopicId: dados.parentTopicId,
      title: dados.titulo,
      description: dados.descricao,
      estimatedMinutes: dados.cargaHorariaMinutos,
      order: (ultimo?.order ?? -1) + 1,
    },
  });
}

export async function atualizarTopico(
  userId: string,
  topicId: string,
  dados: {
    titulo?: string;
    descricao?: string | null;
    cargaHorariaMinutos?: number | null;
    status?: "NAO_INICIADO" | "ESTUDANDO" | "CONCLUIDO" | "PRECISA_REVISAR" | "DOMINADO";
  }
) {
  await garantirDonaDoTopico(userId, topicId);

  if (dados.status === "CONCLUIDO" || dados.status === "DOMINADO") {
    // Um tópico só entra na rotina de revisão espaçada quando a pessoa
    // sinaliza que já aprendeu (concluiu ou dominou) — não faz sentido
    // agendar revisão de algo que ela nem começou a estudar.
    await garantirCartaoDeTopico(userId, topicId);
  }

  const concluiuAgora = dados.status === "CONCLUIDO" || dados.status === "DOMINADO";

  return prisma.topic.update({
    where: { id: topicId },
    data: {
      title: dados.titulo,
      description: dados.descricao,
      estimatedMinutes: dados.cargaHorariaMinutos,
      status: dados.status,
      masteredAt: dados.status === "DOMINADO" ? new Date() : dados.status ? null : undefined,
      // Registrado à parte de masteredAt (que é só para DOMINADO) porque as
      // metas de "tópicos por período" (src/lib/planning) precisam saber
      // quando um tópico virou CONCLUIDO também, não só DOMINADO.
      completedAt: concluiuAgora ? new Date() : dados.status ? null : undefined,
    },
  });
}

export async function removerTopico(userId: string, topicId: string) {
  await garantirDonaDoTopico(userId, topicId);
  await prisma.topic.delete({ where: { id: topicId } });
}

export async function reordenarTopicos(userId: string, moduleId: string, idsEmOrdem: string[]) {
  await garantirDonaDoModulo(userId, moduleId);
  await prisma.$transaction(
    idsEmOrdem.map((id, indice) =>
      prisma.topic.update({ where: { id, moduleId }, data: { order: indice } })
    )
  );
}
