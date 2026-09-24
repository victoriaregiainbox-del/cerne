import { prisma } from "@/lib/prisma";
import { MAX_CORES_POR_PALETA, MAX_PALETAS_POR_PESSOA } from "@/lib/validation/palettes";

class ErroPaleta extends Error {
  constructor(mensagem: string) {
    super(mensagem);
    this.name = "ErroPaleta";
  }
}

export { ErroPaleta };

async function garantirDonaDaPaleta(userId: string, paletaId: string) {
  const paleta = await prisma.colorPalette.findFirst({ where: { id: paletaId, userId } });
  if (!paleta) throw new ErroPaleta("Paleta não encontrada.");
  return paleta;
}

export async function listarPaletas(userId: string) {
  return prisma.colorPalette.findMany({
    where: { userId },
    orderBy: { createdAt: "asc" },
    select: { id: true, name: true, colors: true },
  });
}

export async function criarPaleta(userId: string, nome: string, corInicial?: string) {
  const total = await prisma.colorPalette.count({ where: { userId } });
  if (total >= MAX_PALETAS_POR_PESSOA) {
    throw new ErroPaleta(`Você já tem ${MAX_PALETAS_POR_PESSOA} paletas — exclua alguma para criar outra.`);
  }
  return prisma.colorPalette.create({
    data: { userId, name: nome, colors: corInicial ? [corInicial] : [] },
    select: { id: true, name: true, colors: true },
  });
}

export async function renomearPaleta(userId: string, paletaId: string, nome: string) {
  await garantirDonaDaPaleta(userId, paletaId);
  return prisma.colorPalette.update({
    where: { id: paletaId },
    data: { name: nome },
    select: { id: true, name: true, colors: true },
  });
}

export async function excluirPaleta(userId: string, paletaId: string) {
  await garantirDonaDaPaleta(userId, paletaId);
  await prisma.colorPalette.delete({ where: { id: paletaId } });
}

// Guardar a mesma cor duas vezes na mesma paleta não faz sentido — é ignorado
// em silêncio (idempotente), em vez de virar erro pra quem clicou duas vezes.
export async function adicionarCor(userId: string, paletaId: string, hex: string) {
  const paleta = await garantirDonaDaPaleta(userId, paletaId);
  if (paleta.colors.includes(hex)) return paleta;
  if (paleta.colors.length >= MAX_CORES_POR_PALETA) {
    throw new ErroPaleta(`Cada paleta guarda até ${MAX_CORES_POR_PALETA} cores.`);
  }
  return prisma.colorPalette.update({
    where: { id: paletaId },
    data: { colors: [...paleta.colors, hex] },
    select: { id: true, name: true, colors: true },
  });
}

export async function removerCor(userId: string, paletaId: string, hex: string) {
  const paleta = await garantirDonaDaPaleta(userId, paletaId);
  return prisma.colorPalette.update({
    where: { id: paletaId },
    data: { colors: paleta.colors.filter((cor) => cor !== hex) },
    select: { id: true, name: true, colors: true },
  });
}
