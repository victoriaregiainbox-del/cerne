import { del } from "@vercel/blob";
import type { TipoMaterial } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import type { DadosAtualizarMaterial, DadosCriarMaterialComLink } from "@/lib/validation/materials";

class ErroPermissao extends Error {
  constructor(mensagem = "Você não tem acesso a este recurso.") {
    super(mensagem);
    this.name = "ErroPermissao";
  }
}

export { ErroPermissao };

// Um material pertence a um módulo específico OU à trilha inteira (material
// geral do curso, sem módulo — ex.: apostila que vale para o curso todo) —
// nunca os dois. `AlvoMaterial` modela essa escolha no nível de tipos, e
// `garantirAlvoValido` é o único lugar que decide isso na escrita.
export type AlvoMaterial = { moduleId: string } | { trackId: string };

// ---------------------------------------------------------------------
// Verificação de propriedade (Material -> Module -> Axis -> Track -> User,
// ou Material -> Track -> User direto quando é um material geral)
// ---------------------------------------------------------------------

async function garantirDonaDoModulo(userId: string, moduleId: string) {
  const modulo = await prisma.module.findFirst({
    where: { id: moduleId, axis: { track: { userId } } },
    select: { id: true },
  });
  if (!modulo) throw new ErroPermissao();
  return modulo;
}

async function garantirDonaDaTrilha(userId: string, trackId: string) {
  const trilha = await prisma.track.findFirst({ where: { id: trackId, userId }, select: { id: true } });
  if (!trilha) throw new ErroPermissao();
  return trilha;
}

async function garantirDonaDoMaterial(userId: string, materialId: string) {
  const material = await prisma.material.findFirst({
    where: { id: materialId, OR: [{ module: { axis: { track: { userId } } } }, { track: { userId } }] },
  });
  if (!material) throw new ErroPermissao();
  return material;
}

async function garantirAlvoValido(userId: string, alvo: AlvoMaterial) {
  if ("moduleId" in alvo) {
    await garantirDonaDoModulo(userId, alvo.moduleId);
    return { moduleId: alvo.moduleId, trackId: null };
  }
  await garantirDonaDaTrilha(userId, alvo.trackId);
  return { moduleId: null, trackId: alvo.trackId };
}

// ---------------------------------------------------------------------
// Leitura
// ---------------------------------------------------------------------

export async function listarMateriaisDoModulo(userId: string, moduleId: string) {
  await garantirDonaDoModulo(userId, moduleId);
  return prisma.material.findMany({ where: { moduleId }, orderBy: { createdAt: "desc" } });
}

// Materiais gerais do curso (sem módulo específico) — a lista que aparece no
// topo da aba "Materiais" da trilha, antes dos materiais por módulo.
export async function listarMateriaisGeraisDaTrilha(userId: string, trackId: string) {
  await garantirDonaDaTrilha(userId, trackId);
  return prisma.material.findMany({ where: { trackId }, orderBy: { createdAt: "desc" } });
}

// Todos os materiais da trilha, gerais e por módulo juntos — usado só pela
// busca global e por quem quiser a lista completa sem se importar com a
// origem de cada um.
export async function listarMateriaisDaTrilha(userId: string, trackId: string) {
  await garantirDonaDaTrilha(userId, trackId);

  const materiais = await prisma.material.findMany({
    where: { OR: [{ module: { axis: { trackId } } }, { trackId }] },
    orderBy: { createdAt: "desc" },
    include: {
      module: {
        select: {
          id: true,
          title: true,
          order: true,
          axis: { select: { id: true, title: true, order: true } },
        },
      },
    },
  });

  return materiais;
}

// ---------------------------------------------------------------------
// Escrita
// ---------------------------------------------------------------------

export async function criarMaterialComLink(userId: string, alvo: AlvoMaterial, dados: DadosCriarMaterialComLink) {
  const { moduleId, trackId } = await garantirAlvoValido(userId, alvo);

  return prisma.material.create({
    data: {
      moduleId,
      trackId,
      type: "LINK",
      url: dados.url,
      title: dados.titulo,
      description: dados.descricao,
    },
  });
}

export async function criarMaterialComArquivo(
  userId: string,
  alvo: AlvoMaterial,
  dados: { tipo: Extract<TipoMaterial, "PDF" | "IMAGEM">; url: string; titulo: string; descricao?: string }
) {
  const { moduleId, trackId } = await garantirAlvoValido(userId, alvo);

  return prisma.material.create({
    data: {
      moduleId,
      trackId,
      type: dados.tipo,
      url: dados.url,
      title: dados.titulo,
      description: dados.descricao,
    },
  });
}

export async function atualizarMaterial(userId: string, materialId: string, dados: DadosAtualizarMaterial) {
  const material = await garantirDonaDoMaterial(userId, materialId);

  return prisma.material.update({
    where: { id: materialId },
    data: {
      title: dados.titulo,
      description: dados.descricao,
      // Só materiais do tipo LINK têm a URL editável pela pessoa — PDF/IMAGEM
      // apontam pro arquivo já enviado ao Blob, que não faz sentido trocar
      // por texto livre aqui (pra isso ela remove e envia de novo).
      url: material.type === "LINK" && dados.url ? dados.url : undefined,
    },
  });
}

export async function removerMaterial(userId: string, materialId: string) {
  const material = await garantirDonaDoMaterial(userId, materialId);

  if (material.type !== "LINK") {
    try {
      await del(material.url);
    } catch (erro) {
      // Não trava a exclusão do registro por causa disso — o pior caso é um
      // arquivo órfão no Blob, não uma anotação/material "preso" no banco.
      console.warn("[materials] Falha ao remover arquivo do Blob (seguindo com a exclusão):", erro);
    }
  }

  await prisma.material.delete({ where: { id: materialId } });
}

// Trilha do material, usada pra revalidar as rotas certas depois de uma
// escrita — funciona tanto pro material de módulo quanto pro geral.
export async function obterTrackIdDoMaterial(materialId: string): Promise<string | null> {
  const material = await prisma.material.findFirst({
    where: { id: materialId },
    select: { trackId: true, module: { select: { axis: { select: { trackId: true } } } } },
  });
  return material?.trackId ?? material?.module?.axis.trackId ?? null;
}
