import { NextResponse } from "next/server";

import { auth } from "@/lib/auth/auth";
import { obterTraducaoPalavra } from "@/lib/translation/service";
import { traduzirPalavraSchema } from "@/lib/validation/translation";

export async function POST(request: Request) {
  const session = await auth();
  if (!session?.user?.id) {
    return NextResponse.json({ error: "nao_autenticado" }, { status: 401 });
  }

  const body = await request.json().catch(() => null);
  const dados = traduzirPalavraSchema.safeParse(body);
  if (!dados.success) {
    return NextResponse.json({ error: "dados_invalidos" }, { status: 400 });
  }

  try {
    const resultado = await obterTraducaoPalavra(
      dados.data.texto,
      dados.data.idiomaOrigem,
      dados.data.idiomaDestino
    );
    return NextResponse.json(resultado);
  } catch {
    return NextResponse.json(
      { error: "falha_ao_traduzir", mensagem: "Não deu para traduzir agora. Tente de novo em instantes." },
      { status: 502 }
    );
  }
}
