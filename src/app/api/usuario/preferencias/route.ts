import { NextResponse } from "next/server";
import { z } from "zod";

import { auth } from "@/lib/auth/auth";
import { prisma } from "@/lib/prisma";

const preferenciasSchema = z.object({
  theme: z.enum(["claro", "escuro", "sistema"]).optional(),
});

const TEMA_PARA_ENUM = {
  claro: "CLARO",
  escuro: "ESCURO",
  sistema: "SISTEMA",
} as const;

export async function PATCH(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "nao_autenticado" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const parsed = preferenciasSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "dados_invalidos" }, { status: 400 });
  }

  const data: { theme?: "CLARO" | "ESCURO" | "SISTEMA" } = {};
  if (parsed.data.theme) {
    data.theme = TEMA_PARA_ENUM[parsed.data.theme];
  }

  await prisma.user.update({ where: { id: session.user.id }, data });

  return NextResponse.json({ ok: true });
}
