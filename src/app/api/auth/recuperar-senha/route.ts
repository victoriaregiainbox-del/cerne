import { NextResponse } from "next/server";
import { randomBytes } from "node:crypto";

import { prisma } from "@/lib/prisma";
import { requestPasswordResetSchema } from "@/lib/validation/auth";
import { sendTransactionalEmail, buildPasswordResetEmailHtml } from "@/lib/email";

const RESET_TOKEN_TTL_MS = 60 * 60 * 1000;

// Prefixo próprio no "identifier" para não colidir com tokens de verificação
// de e-mail, que reaproveitam a mesma tabela VerificationToken.
function resetIdentifier(email: string) {
  return `pwreset:${email}`;
}

export async function POST(request: Request) {
  const body = await request.json().catch(() => null);
  const parsed = requestPasswordResetSchema.safeParse(body);

  if (!parsed.success) {
    return NextResponse.json({ error: "dados_invalidos" }, { status: 400 });
  }

  const { email } = parsed.data;
  const user = await prisma.user.findUnique({ where: { email } });

  // Resposta idêntica exista ou não a conta, para não revelar quais e-mails
  // estão cadastrados.
  if (user?.passwordHash) {
    const token = randomBytes(32).toString("hex");
    const identifier = resetIdentifier(email);

    await prisma.verificationToken.deleteMany({ where: { identifier } });
    await prisma.verificationToken.create({
      data: {
        identifier,
        token,
        expires: new Date(Date.now() + RESET_TOKEN_TTL_MS),
      },
    });

    const resetUrl = `${process.env.AUTH_URL ?? "http://localhost:3000"}/redefinir-senha?token=${token}&email=${encodeURIComponent(email)}`;

    await sendTransactionalEmail({
      to: email,
      subject: "Redefinir sua senha no Cerne",
      html: buildPasswordResetEmailHtml(resetUrl),
    });
  }

  return NextResponse.json({ ok: true });
}
