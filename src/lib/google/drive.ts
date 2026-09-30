import { google } from "googleapis";
import { Readable } from "node:stream";

import { prisma } from "@/lib/prisma";
import { obterClienteAutenticado } from "@/lib/google/oauth";

const NOME_PASTA = "Materiais do Cerne";

// Erros de validação nossos (não vêm da API do Google) — a Server Action
// que chama enviarMaterialParaDrive precisa distinguir isso de um erro real
// da API pra não passar essas mensagens por traduzirErroGoogle (cujo texto
// genérico de reserva menciona especificamente "Google Calendar").
export class ErroMaterialDrive extends Error {}

async function obterClienteDrive(userId: string) {
  const auth = await obterClienteAutenticado(userId);
  return google.drive({ version: "v3", auth });
}

// A pasta dedicada só é criada no primeiro backup — não faz sentido criar
// uma pasta vazia no Drive só por ligar o switch nas configurações (mesmo
// raciocínio já aplicado ao calendário de estudos, ver calendar.ts).
export async function obterOuCriarPastaDeMateriais(userId: string): Promise<string> {
  const integracao = await prisma.googleIntegration.findUnique({ where: { userId } });
  if (integracao?.driveFolderId) return integracao.driveFolderId;

  const drive = await obterClienteDrive(userId);
  const { data } = await drive.files.create({
    requestBody: { name: NOME_PASTA, mimeType: "application/vnd.google-apps.folder" },
    fields: "id",
  });

  if (!data.id) throw new Error("O Google não devolveu o id da pasta criada.");

  await prisma.googleIntegration.update({
    where: { userId },
    data: { driveFolderId: data.id },
  });

  return data.id;
}

function mimeTypePorTipo(tipo: "PDF" | "IMAGEM", contentTypeDoArquivo: string | null): string {
  if (tipo === "PDF") return "application/pdf";
  if (contentTypeDoArquivo && contentTypeDoArquivo.startsWith("image/")) return contentTypeDoArquivo;
  return "image/jpeg";
}

// Envia um material (PDF ou imagem) já hospedado no Vercel Blob para a pasta
// "Materiais do Cerne" da pessoa no Drive: busca os bytes do arquivo a
// partir da própria URL pública do Blob e os envia como um arquivo novo.
// É uma ação manual, por material — nunca automática, mesmo filosofia do
// resto da integração com o Google (a pessoa decide o que sincroniza).
export async function enviarMaterialParaDrive(userId: string, materialId: string): Promise<string> {
  const material = await prisma.material.findFirst({
    where: { id: materialId, OR: [{ module: { axis: { track: { userId } } } }, { track: { userId } }] },
  });
  if (!material) throw new ErroMaterialDrive("Material não encontrado.");
  if (material.type === "LINK") {
    throw new ErroMaterialDrive("Materiais do tipo link não têm arquivo para enviar ao Drive.");
  }

  const integracao = await prisma.googleIntegration.findUnique({ where: { userId } });
  if (!integracao?.driveEnabled) {
    throw new ErroMaterialDrive("O backup no Google Drive não está ativado. Ative nas configurações antes de continuar.");
  }

  const resposta = await fetch(material.url);
  if (!resposta.ok) {
    throw new ErroMaterialDrive("Não foi possível ler o arquivo original para enviar ao Drive.");
  }
  const buffer = Buffer.from(await resposta.arrayBuffer());

  const drive = await obterClienteDrive(userId);
  const folderId = await obterOuCriarPastaDeMateriais(userId);

  const { data } = await drive.files.create({
    requestBody: { name: material.title, parents: [folderId] },
    media: {
      mimeType: mimeTypePorTipo(material.type as "PDF" | "IMAGEM", resposta.headers.get("content-type")),
      body: Readable.from(buffer),
    },
    fields: "id",
  });

  if (!data.id) throw new Error("O Google não devolveu o id do arquivo criado no Drive.");

  await prisma.material.update({ where: { id: materialId }, data: { driveFileId: data.id } });

  return data.id;
}
