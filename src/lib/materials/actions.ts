"use server";

import { randomUUID } from "node:crypto";

import { revalidatePath } from "next/cache";
import { put } from "@vercel/blob";

import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/prisma";
import * as service from "@/lib/materials/service";
import type { AlvoMaterial } from "@/lib/materials/service";
import {
  TAMANHO_MAXIMO_ARQUIVO_BYTES,
  TIPOS_MIME_IMAGEM,
  TIPOS_MIME_PDF,
  atualizarMaterialSchema,
  camposMaterialSchema,
  criarMaterialComLinkSchema,
} from "@/lib/validation/materials";
import { ErroMaterialDrive, enviarMaterialParaDrive } from "@/lib/google/drive";
import { traduzirErroGoogle } from "@/lib/google/sync";

async function exigirUsuario() {
  const session = await auth();
  if (!session?.user?.id) {
    throw new Error("Você precisa estar logada para fazer isso.");
  }
  return session.user.id;
}

function revalidarMateriais(trackId: string) {
  revalidatePath(`/trilhas/${trackId}`);
  revalidatePath(`/trilhas/${trackId}/materiais`);
}

async function obterTrackIdDoModulo(moduleId: string): Promise<string> {
  const modulo = await prisma.module.findFirst({
    where: { id: moduleId },
    select: { axis: { select: { trackId: true } } },
  });
  if (!modulo) throw new Error("Módulo não encontrado.");
  return modulo.axis.trackId;
}

async function obterTrackIdDoAlvo(alvo: AlvoMaterial): Promise<string> {
  return "moduleId" in alvo ? obterTrackIdDoModulo(alvo.moduleId) : alvo.trackId;
}

// Traduz o erro que o @vercel/blob lança de forma síncrona quando não há
// token configurado (BLOB_READ_WRITE_TOKEN ausente) numa mensagem amigável
// em português — mesmo espírito do "nunca um erro cru na tela" já aplicado
// aos erros do Google (ver src/lib/google/sync.ts).
function traduzirErroBlob(erro: unknown): string {
  const mensagem = erro instanceof Error ? erro.message : String(erro);
  if (mensagem.includes("BLOB_READ_WRITE_TOKEN") || mensagem.includes("blob credentials") || mensagem.includes("read-write token")) {
    return "O envio de arquivos ainda não foi configurado neste site (falta o BLOB_READ_WRITE_TOKEN). Veja o passo a passo no README, ou cadastre este material como link por enquanto.";
  }
  return "Não foi possível enviar o arquivo agora. Tente de novo em instantes.";
}

export async function listarMateriaisDoModuloAction(moduleId: string) {
  const userId = await exigirUsuario();
  return service.listarMateriaisDoModulo(userId, moduleId);
}

export async function listarMateriaisDaTrilhaAction(trackId: string) {
  const userId = await exigirUsuario();
  return service.listarMateriaisDaTrilha(userId, trackId);
}

export async function criarMaterialComLinkAction(alvo: AlvoMaterial, input: unknown) {
  const userId = await exigirUsuario();
  const dados = criarMaterialComLinkSchema.parse(input);
  const material = await service.criarMaterialComLink(userId, alvo, dados);
  revalidarMateriais(await obterTrackIdDoAlvo(alvo));
  return material;
}

// Recebe o arquivo como FormData (não dá pra passar um File por um argumento
// serializado comum de Server Action) — valida tipo, tamanho e os campos de
// texto antes de subir pro Blob.
export async function criarMaterialComArquivoAction(alvo: AlvoMaterial, formData: FormData) {
  const userId = await exigirUsuario();

  const tipo = formData.get("tipo");
  if (tipo !== "PDF" && tipo !== "IMAGEM") {
    throw new Error("Tipo de material inválido.");
  }

  const arquivo = formData.get("arquivo");
  if (!(arquivo instanceof File) || arquivo.size === 0) {
    throw new Error("Selecione um arquivo para enviar.");
  }

  const camposValidados = camposMaterialSchema.parse({
    titulo: formData.get("titulo"),
    descricao: formData.get("descricao") || undefined,
  });

  const tiposPermitidos: readonly string[] = tipo === "PDF" ? TIPOS_MIME_PDF : TIPOS_MIME_IMAGEM;
  if (!tiposPermitidos.includes(arquivo.type)) {
    throw new Error(
      tipo === "PDF"
        ? "Só é possível enviar arquivos PDF neste campo."
        : "Só é possível enviar imagens PNG, JPEG ou WEBP neste campo."
    );
  }

  if (arquivo.size > TAMANHO_MAXIMO_ARQUIVO_BYTES) {
    throw new Error("O arquivo é muito grande. O tamanho máximo permitido é 15MB.");
  }

  const extensao = arquivo.name.split(".").pop() || (tipo === "PDF" ? "pdf" : "bin");
  const caminho = `materiais/${userId}/${randomUUID()}.${extensao}`;

  let resultado;
  try {
    resultado = await put(caminho, arquivo, { access: "public", contentType: arquivo.type });
  } catch (erro) {
    throw new Error(traduzirErroBlob(erro));
  }

  const material = await service.criarMaterialComArquivo(userId, alvo, {
    tipo,
    url: resultado.url,
    titulo: camposValidados.titulo,
    descricao: camposValidados.descricao,
  });

  revalidarMateriais(await obterTrackIdDoAlvo(alvo));
  return material;
}

export async function atualizarMaterialAction(materialId: string, trackId: string, input: unknown) {
  const userId = await exigirUsuario();
  const dados = atualizarMaterialSchema.parse(input);
  const material = await service.atualizarMaterial(userId, materialId, dados);
  revalidarMateriais(trackId);
  return material;
}

export async function removerMaterialAction(materialId: string, trackId: string) {
  const userId = await exigirUsuario();
  await service.removerMaterial(userId, materialId);
  revalidarMateriais(trackId);
}

export async function enviarMaterialParaDriveAction(materialId: string, trackId: string) {
  const userId = await exigirUsuario();
  try {
    const driveFileId = await enviarMaterialParaDrive(userId, materialId);
    revalidarMateriais(trackId);
    return driveFileId;
  } catch (erro) {
    // Erros de validação nossos (material não encontrado, tipo LINK, backup
    // desligado) já vêm com mensagem amigável própria — só o que realmente
    // veio da API do Google passa pelo tradutor comum.
    if (erro instanceof ErroMaterialDrive) throw erro;
    throw new Error(traduzirErroGoogle(erro));
  }
}
