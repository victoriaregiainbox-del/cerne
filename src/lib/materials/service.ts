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

// ---------------------------------------------------------------------
// Verificação de propriedade (Material -> Module -> Axis -> Track -> User)
// ---------------------------------------------------------------------

async function garantirDonaDoModulo(userId: string, moduleId: string) {
  const modulo = await prisma.module.findFirst({
    where: { id: moduleId, axis: { track: { userId } } },
    select: { id: true },
  });
  if (!modulo) throw new ErroPermissao();
  return modulo;
}

async function garantirDonaDoMaterial(userId: string, materialId: string) {
  const material = await prisma.material.findFirst({
    where: { id: materialId, module: { axis: { track: { userId } } } },
  });
  if (!material) throw new ErroPermissao();
  return material;
}

async function garantirDonaDaTrilha(userId: string, trackId: string) {
  const trilha = await prisma.track.findFirst({ where: { id: trackId, userId }, select: { id: true } });
  if (!trilha) throw new ErroPermissao();
  return trilha;
}

// ---------------------------------------------------------------------
// Leitura
// ---------------------------------------------------------------------

export async function listarMateriaisDoModulo(userId: string, moduleId: string) {
  await garantirDonaDoModulo(userId, moduleId);
  return prisma.material.findMany({ where: { moduleId }, orderBy: { createdAt: "desc" } });
}

export async function listarMateriaisDaTrilha(userId: string, trackId: string) {
  await garantirDonaDaTrilha(userId, trackId);

  const materiais = await prisma.material.findMany({
    where: { module: { axis: { trackId } } },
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

export async function criarMaterialComLink(userId: string, moduleId: string, dados: DadosCriarMaterialComLink) {
  await garantirDonaDoModulo(userId, moduleId);

  return prisma.material.create({
    data: {
      moduleId,
      type: "LINK",
      url: dados.url,
      title: dados.titulo,
      description: dados.descricao,
    },
  });
}

export async function criarMaterialComArquivo(
  userId: string,
  moduleId: string,
  dados: { tipo: Extract<TipoMaterial, "PDF" | "IMAGEM">; url: string; titulo: string; descricao?: string }
) {
  await garantirDonaDoModulo(userId, moduleId);

  return prisma.material.create({
    data: {
      moduleId,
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
