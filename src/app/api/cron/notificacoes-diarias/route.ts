import { NextResponse } from "next/server";

import { verificarNotificacoesDiariasParaTodos } from "@/lib/notifications/triggers";

// Chamado uma vez por dia pelo cron da hospedagem (ver vercel.json). Reúne
// revisão pendente, meta em risco e o resumo dos blocos de estudo do dia num
// único cron (em vez de um por tipo de aviso) para não multiplicar o número
// de tarefas agendadas do plano gratuito da Vercel — nenhum dos três avisos
// tem urgência de minuto a minuto que justifique rodar mais vezes por dia.
export async function GET(request: Request) {
  const segredoEsperado = process.env.CRON_SECRET;
  const segredoRecebido = request.headers.get("authorization")?.replace("Bearer ", "");

  if (!segredoEsperado || segredoRecebido !== segredoEsperado) {
    return NextResponse.json({ error: "não autorizado" }, { status: 401 });
  }

  const resultado = await verificarNotificacoesDiariasParaTodos();
  return NextResponse.json(resultado);
}
