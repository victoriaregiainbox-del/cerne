import { prisma } from "@/lib/prisma";

export async function obterPreferenciaTraducao(userId: string): Promise<boolean> {
  const usuario = await prisma.user.findUnique({
    where: { id: userId },
    select: { hoverTranslationEnabled: true },
  });
  return usuario?.hoverTranslationEnabled ?? true;
}

export async function atualizarPreferenciaTraducao(userId: string, ativado: boolean) {
  await prisma.user.update({ where: { id: userId }, data: { hoverTranslationEnabled: ativado } });
}
