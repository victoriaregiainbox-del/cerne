import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";

import { auth } from "@/lib/auth/auth";
import { gerarUrlDeAutorizacao, ESCOPO_CALENDAR, ESCOPO_DRIVE } from "@/lib/google/oauth";
import { NOME_COOKIE_STATE } from "@/lib/google/constantes";

// A pessoa chega aqui clicando em "Conectar Google Calendar" ou "Conectar
// Google Drive" nas configurações — nunca no cadastro ou no login, como
// exige o briefing (consentimento incremental).
export async function GET(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.redirect(new URL("/entrar", request.url));
  }

  const url = new URL(request.url);
  const incluirDrive = url.searchParams.get("drive") === "1";
  const escopos = [ESCOPO_CALENDAR, ...(incluirDrive ? [ESCOPO_DRIVE] : [])];

  let urlAutorizacao: string;
  const state = randomBytes(24).toString("hex");

  try {
    urlAutorizacao = gerarUrlDeAutorizacao(state, escopos);
  } catch (erro) {
    console.error("[google/conectar]", erro);
    const urlErro = new URL("/configuracoes", request.url);
    urlErro.searchParams.set(
      "google_erro",
      "A conexão com o Google ainda não está configurada neste site. Avise quem administra o Cerne."
    );
    return NextResponse.redirect(urlErro);
  }

  const resposta = NextResponse.redirect(urlAutorizacao);
  resposta.cookies.set(NOME_COOKIE_STATE, state, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    maxAge: 600,
    path: "/",
  });
  return resposta;
}
