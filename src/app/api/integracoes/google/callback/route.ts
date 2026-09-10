import { NextResponse } from "next/server";
import { cookies } from "next/headers";

import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/prisma";
import { trocarCodigoPorTokens, ESCOPO_CALENDAR, ESCOPO_DRIVE } from "@/lib/google/oauth";
import { cifrarToken } from "@/lib/google/crypto";
import { NOME_COOKIE_STATE } from "@/lib/google/constantes";

function redirecionarComMensagem(baseUrl: string, tipo: "sucesso" | "erro", mensagem: string) {
  const url = new URL("/configuracoes", baseUrl);
  url.searchParams.set(tipo === "sucesso" ? "google_ok" : "google_erro", mensagem);
  return NextResponse.redirect(url);
}

export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.redirect(new URL("/entrar", request.url));
  }

  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const state = url.searchParams.get("state");
  const erroDoGoogle = url.searchParams.get("error");
  const cookieStore = await cookies();
  const stateEsperado = cookieStore.get(NOME_COOKIE_STATE)?.value;

  if (erroDoGoogle) {
    const mensagem =
      erroDoGoogle === "access_denied"
        ? "Você não concedeu a permissão — a integração não foi ativada."
        : "O Google recusou a solicitação de conexão.";
    return redirecionarComMensagem(request.url, "erro", mensagem);
  }

  if (!code || !state || !stateEsperado || state !== stateEsperado) {
    return redirecionarComMensagem(
      request.url,
      "erro",
      "O link de conexão expirou ou é inválido. Tente conectar de novo."
    );
  }

  try {
    const tokens = await trocarCodigoPorTokens(code);
    if (!tokens.refresh_token && !tokens.access_token) {
      throw new Error("O Google não devolveu nenhum token utilizável.");
    }

    const escoposConcedidos = tokens.scope?.split(" ") ?? [];
    const calendarConcedido = escoposConcedidos.includes(ESCOPO_CALENDAR);
    const driveConcedido = escoposConcedidos.includes(ESCOPO_DRIVE);

    const existente = await prisma.googleIntegration.findUnique({
      where: { userId: session.user.id },
      select: { encryptedRefreshToken: true },
    });

    await prisma.googleIntegration.upsert({
      where: { userId: session.user.id },
      update: {
        calendarEnabled: calendarConcedido || undefined,
        driveEnabled: driveConcedido || undefined,
        encryptedAccessToken: tokens.access_token ? cifrarToken(tokens.access_token) : undefined,
        // O Google só manda refresh_token na primeira autorização (ou
        // quando forçamos prompt=consent, que é o nosso caso) — se por
        // algum motivo não vier de novo, mantém o que já existia em vez
        // de apagar um token ainda válido.
        encryptedRefreshToken: tokens.refresh_token
          ? cifrarToken(tokens.refresh_token)
          : existente?.encryptedRefreshToken,
        tokenExpiresAt: tokens.expiry_date ? new Date(tokens.expiry_date) : undefined,
        scopes: escoposConcedidos,
        lastSyncError: null,
      },
      create: {
        userId: session.user.id,
        calendarEnabled: calendarConcedido,
        driveEnabled: driveConcedido,
        encryptedAccessToken: tokens.access_token ? cifrarToken(tokens.access_token) : null,
        encryptedRefreshToken: tokens.refresh_token ? cifrarToken(tokens.refresh_token) : null,
        tokenExpiresAt: tokens.expiry_date ? new Date(tokens.expiry_date) : null,
        scopes: escoposConcedidos,
      },
    });

    const resposta = redirecionarComMensagem(
      request.url,
      "sucesso",
      "Conta do Google conectada com sucesso."
    );
    resposta.cookies.delete(NOME_COOKIE_STATE);
    return resposta;
  } catch (erro) {
    console.error("[google/callback]", erro);
    return redirecionarComMensagem(
      request.url,
      "erro",
      "Não foi possível concluir a conexão com o Google. Tente de novo."
    );
  }
}
