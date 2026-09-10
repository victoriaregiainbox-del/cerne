import NextAuth from "next-auth";
import { NextResponse } from "next/server";

import { authConfig } from "@/lib/auth/auth.config";

const { auth } = NextAuth(authConfig);

const ROTAS_PROTEGIDAS = ["/painel"];

export default auth((request) => {
  const estaProtegida = ROTAS_PROTEGIDAS.some((rota) =>
    request.nextUrl.pathname.startsWith(rota)
  );

  if (estaProtegida && !request.auth) {
    const url = new URL("/entrar", request.nextUrl.origin);
    url.searchParams.set("callbackUrl", request.nextUrl.pathname);
    return NextResponse.redirect(url);
  }
});

export const config = {
  matcher: ["/painel/:path*"],
};
