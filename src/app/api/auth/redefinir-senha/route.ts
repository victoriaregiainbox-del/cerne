import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { resetPasswordSchema } from "@/lib/validation/auth";
import { hashPassword } from "@/lib/auth/password";

function resetIdentifier(email: string) {
  return `pwreset:${email}`;
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = resetPasswordSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json(
      { error: "dados_invalidos", detalhes: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const { email, token, password } = parsed.data;
  const identifier = resetIdentifier(email);

  const resetToken = await prisma.verificationToken.findUnique({
    where: { identifier_token: { identifier, token } },
  });

  if (!resetToken || resetToken.expires < new Date()) {
    return NextResponse.json({ error: "token_invalido_ou_expirado" }, { status: 400 });
  }

  const passwordHash = await hashPassword(password);

  await prisma.$transaction([
    prisma.user.update({
      where: { email },
      // Também invalida sessões abertas em outros dispositivos.
      data: { passwordHash, sessionVersion: { increment: 1 } },
    }),
    prisma.verificationToken.delete({
      where: { identifier_token: { identifier, token } },
    }),
  ]);

  return NextResponse.json({ ok: true });
}
