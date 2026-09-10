import { NextResponse } from "next/server";
import { z } from "zod";

import { auth } from "@/lib/auth/auth";
import { resolverCurriculo } from "@/lib/curriculum/resolve";

const corpoSchema = z.object({
  assunto: z.string().trim().min(2).max(200),
});

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "nao_autenticado" }, { status: 401 });
  }

  const corpo = await request.json().catch(() => null);
  const parsed = corpoSchema.safeParse(corpo);
  if (!parsed.success) {
    return NextResponse.json({ error: "dados_invalidos" }, { status: 400 });
  }

  try {
    const resultado = await resolverCurriculo(parsed.data.assunto);
    return NextResponse.json(resultado);
  } catch (erro) {
    const mensagem =
      erro instanceof Error ? erro.message : "Não foi possível gerar a estrutura de estudo.";

    console.error("[curriculo/gerar]", erro);
    return NextResponse.json({ error: "falha_na_geracao", mensagem }, { status: 502 });
  }
}
