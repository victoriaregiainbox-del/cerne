import { google } from "googleapis";

import { prisma } from "@/lib/prisma";
import { decifrarToken } from "@/lib/google/crypto";
import { ESCOPO_DRIVE } from "@/lib/google/oauth";

export async function obterStatusIntegracao(userId: string) {
  const integracao = await prisma.googleIntegration.findUnique({ where: { userId } });

  return {
    conectado: Boolean(integracao?.encryptedRefreshToken),
    calendarEnabled: integracao?.calendarEnabled ?? false,
    driveEnabled: integracao?.driveEnabled ?? false,
    // Se a pessoa nunca aceitou o escopo do Drive, "ativar o backup" precisa
    // primeiro pedir esse consentimento — não dá só pra marcar o switch.
    driveEscopoConcedido: integracao?.scopes.includes(ESCOPO_DRIVE) ?? false,
    lastSyncAt: integracao?.lastSyncAt ?? null,
    lastSyncError: integracao?.lastSyncError ?? null,
  };
}

export async function desconectarGoogle(userId: string): Promise<void> {
  const integracao = await prisma.googleIntegration.findUnique({ where: { userId } });
  if (!integracao) return;

  // Revoga o acesso do lado do Google também — desconectar só no nosso
  // banco deixaria o Cerne sem acesso mas o token ainda válido lá fora.
  const tokenParaRevogar = integracao.encryptedRefreshToken ?? integracao.encryptedAccessToken;
  if (tokenParaRevogar) {
    try {
      const cliente = new google.auth.OAuth2();
      await cliente.revokeToken(decifrarToken(tokenParaRevogar));
    } catch (erro) {
      // Se o token já estava inválido/expirado, o Google recusa a
      // revogação — não é motivo pra impedir a pessoa de desconectar por
      // aqui, então só registra e segue.
      console.warn("[google] Falha ao revogar token (seguindo com a desconexão local):", erro);
    }
  }

  await prisma.googleIntegration.delete({ where: { userId } });
}

export async function atualizarPreferenciasGoogle(
  userId: string,
  dados: { calendarEnabled?: boolean; driveEnabled?: boolean }
) {
  const integracao = await prisma.googleIntegration.findUnique({ where: { userId } });
  if (!integracao) {
    throw new Error("Conecte sua conta do Google antes de ajustar as preferências.");
  }

  return prisma.googleIntegration.update({
    where: { userId },
    data: dados,
  });
}
