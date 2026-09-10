import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const email = typeof body?.email === "string" ? body.email.toLowerCase() : null;
  const token = typeof body?.token === "string" ? body.token : null;

  if (!email || !token) {
    return NextResponse.json({ error: "dados_invalidos" }, { status: 400 });
  }

  const verificationToken = await prisma.verificationToken.findUnique({
    where: { identifier_token: { identifier: email, token } },
  });

  if (!verificationToken || verificationToken.expires < new Date()) {
    // O token já pode ter sido consumido por uma chamada anterior (ex.: o
    // efeito da página rodando duas vezes em desenvolvimento, ou a pessoa
    // clicando no link de novo). Se o e-mail já está confirmado, trata como
    // sucesso em vez de erro.
    const usuario = await prisma.user.findUnique({
      where: { email },
      select: { emailVerified: true },
    });

    if (usuario?.emailVerified) {
      return NextResponse.json({ verified: true });
    }

    return NextResponse.json({ error: "token_invalido_ou_expirado" }, { status: 400 });
  }

  await prisma.$transaction([
    prisma.user.update({
      where: { email },
      data: { emailVerified: new Date() },
    }),
    prisma.verificationToken.delete({
      where: { identifier_token: { identifier: email, token } },
    }),
  ]);

  return NextResponse.json({ verified: true });
}
