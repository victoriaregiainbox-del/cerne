import { NextResponse } from "next/server";

import { prisma } from "@/lib/prisma";
import { sincronizarAgora } from "@/lib/google/sync";

// Chamado periodicamente pelo agendador de cron da hospedagem (ver
// vercel.json e o passo a passo de publicação) — é a "sincronização
// periódica como reserva" que o briefing pede para quando não há webhook
// (webhook exige uma URL pública, que só existe depois do site publicado;
// mesmo depois, isso continua valendo como rede de segurança).
export async function GET(request: Request) {
  const segredoEsperado = process.env.CRON_SECRET;
  const segredoRecebido = request.headers.get("authorization")?.replace("Bearer ", "");

  if (!segredoEsperado || segredoRecebido !== segredoEsperado) {
    return NextResponse.json({ error: "não autorizado" }, { status: 401 });
  }

  const integracoes = await prisma.googleIntegration.findMany({
    where: { calendarEnabled: true },
    select: { userId: true },
  });

  let sucesso = 0;
  let falha = 0;

  for (const { userId } of integracoes) {
    try {
      await sincronizarAgora(userId);
      sucesso += 1;
    } catch {
      // O erro já fica salvo em GoogleIntegration.lastSyncError (feito
      // dentro de sincronizarAgora) — aqui só contamos pra não travar as
      // outras pessoas por causa de uma sincronização que falhou.
      falha += 1;
    }
  }

  return NextResponse.json({ totalContas: integracoes.length, sucesso, falha });
}
