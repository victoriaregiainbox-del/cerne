import { google } from "googleapis";
import type { OAuth2Client } from "google-auth-library";

import { prisma } from "@/lib/prisma";
import { cifrarToken, decifrarToken } from "@/lib/google/crypto";

// Escopos pedidos de forma incremental (nunca no cadastro/login — só quando
// a pessoa liga a integração nas configurações). Drive usa "drive.file":
// só arquivos que o próprio Cerne criar, nunca o Drive inteiro da pessoa.
export const ESCOPO_CALENDAR = "https://www.googleapis.com/auth/calendar";
export const ESCOPO_DRIVE = "https://www.googleapis.com/auth/drive.file";

function obterUrlBase(): string {
  return process.env.AUTH_URL ?? "http://localhost:3000";
}

export function obterRedirectUri(): string {
  return `${obterUrlBase()}/api/integracoes/google/callback`;
}

function criarClienteBase(): OAuth2Client {
  const clientId = process.env.GOOGLE_CLIENT_ID;
  const clientSecret = process.env.GOOGLE_CLIENT_SECRET;
  if (!clientId || !clientSecret) {
    throw new Error(
      "GOOGLE_CLIENT_ID/GOOGLE_CLIENT_SECRET não configurados — necessários para conectar o Google Calendar."
    );
  }

  return new google.auth.OAuth2(clientId, clientSecret, obterRedirectUri());
}

export function gerarUrlDeAutorizacao(state: string, escopos: string[]): string {
  const cliente = criarClienteBase();
  return cliente.generateAuthUrl({
    access_type: "offline",
    prompt: "consent", // garante que o refresh_token volte mesmo em reconexões
    scope: escopos,
    state,
  });
}

export async function trocarCodigoPorTokens(code: string) {
  const cliente = criarClienteBase();
  const { tokens } = await cliente.getToken(code);
  return tokens;
}

class ErroIntegracaoGoogle extends Error {}
export { ErroIntegracaoGoogle };

// Devolve um cliente OAuth2 já autenticado para a pessoa, com refresh
// automático — sempre que o googleapis renovar o access token sozinho
// (usando o refresh token guardado), o listener abaixo recifra e salva o
// novo valor, então a próxima chamada já usa o token atualizado.
export async function obterClienteAutenticado(userId: string): Promise<OAuth2Client> {
  const integracao = await prisma.googleIntegration.findUnique({ where: { userId } });

  if (!integracao?.encryptedRefreshToken) {
    throw new ErroIntegracaoGoogle(
      "Sua conta do Google ainda não está conectada. Conecte nas configurações antes de sincronizar."
    );
  }

  const cliente = criarClienteBase();
  cliente.setCredentials({
    access_token: integracao.encryptedAccessToken ? decifrarToken(integracao.encryptedAccessToken) : undefined,
    refresh_token: decifrarToken(integracao.encryptedRefreshToken),
    expiry_date: integracao.tokenExpiresAt?.getTime(),
  });

  cliente.on("tokens", (tokens) => {
    prisma.googleIntegration
      .update({
        where: { userId },
        data: {
          encryptedAccessToken: tokens.access_token ? cifrarToken(tokens.access_token) : undefined,
          tokenExpiresAt: tokens.expiry_date ? new Date(tokens.expiry_date) : undefined,
        },
      })
      .catch((erro) => {
        console.error("[google] Falha ao salvar token renovado:", erro);
      });
  });

  return cliente;
}
