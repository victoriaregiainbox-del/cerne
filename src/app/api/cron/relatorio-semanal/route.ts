import { NextResponse } from "next/server";

import { gerarRelatoriosDaSemanaParaTodos } from "@/lib/growth/relatorio";

// Chamado semanalmente pelo cron da hospedagem (ver vercel.json) para gerar
// o relatório da semana que acabou de terminar, para todas as pessoas que
// não desligaram a notificação de relatório semanal. O agendamento
// (segunda de manhã) garante que a semana anterior já fechou por completo.
export async function GET(request: Request) {
  const segredoEsperado = process.env.CRON_SECRET;
  const segredoRecebido = request.headers.get("authorization")?.replace("Bearer ", "");

  if (!segredoEsperado || segredoRecebido !== segredoEsperado) {
    return NextResponse.json({ error: "não autorizado" }, { status: 401 });
  }

  const semanaPassada = new Date();
  semanaPassada.setDate(semanaPassada.getDate() - 7);

  const resultado = await gerarRelatoriosDaSemanaParaTodos(semanaPassada);
  return NextResponse.json(resultado);
}
