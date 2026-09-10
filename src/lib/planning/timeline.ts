import { prisma } from "@/lib/prisma";

// Linha do tempo até a data-alvo de uma trilha: agrupa os blocos de estudo
// (CalendarEvent) por semana e resume se o ritmo atual chega lá — não é o
// gerador de nada, só uma leitura do que já está no calendário.

function inicioDaSemana(data: Date): Date {
  const copia = new Date(data);
  copia.setHours(0, 0, 0, 0);
  copia.setDate(copia.getDate() - copia.getDay());
  return copia;
}

export interface ResumoLinhaDoTempo {
  trilha: { id: string; title: string; color: string; examDate: Date | null };
  semanas: { inicioDaSemana: Date; itens: Awaited<ReturnType<typeof buscarEventosDaTrilha>> }[];
  diasRestantes: number | null;
  blocosPendentes: number;
  blocosAtrasados: number;
  minutosRestantesEstimados: number;
  noRitmo: boolean | null;
}

async function buscarEventosDaTrilha(userId: string, trackId: string) {
  return prisma.calendarEvent.findMany({
    where: { userId, trackId },
    orderBy: { start: "asc" },
    include: { topic: { select: { id: true, title: true } } },
  });
}

async function escolherTrilha(userId: string, trackId?: string) {
  if (trackId) {
    return prisma.track.findFirst({
      where: { id: trackId, userId },
      select: { id: true, title: true, color: true, examDate: true },
    });
  }

  // Sem trilha escolhida: prioriza a trilha ativa com data-alvo mais
  // próxima (é o cenário em que a linha do tempo é mais útil); na ausência
  // de qualquer data-alvo, cai para a trilha ativa mais recente.
  const comData = await prisma.track.findFirst({
    where: { userId, status: "ATIVA", examDate: { not: null } },
    orderBy: { examDate: "asc" },
    select: { id: true, title: true, color: true, examDate: true },
  });
  if (comData) return comData;

  return prisma.track.findFirst({
    where: { userId, status: "ATIVA" },
    orderBy: { createdAt: "desc" },
    select: { id: true, title: true, color: true, examDate: true },
  });
}

export async function obterLinhaDoTempo(userId: string, trackId?: string): Promise<ResumoLinhaDoTempo | null> {
  const trilha = await escolherTrilha(userId, trackId);
  if (!trilha) return null;

  const eventos = await buscarEventosDaTrilha(userId, trilha.id);
  const agora = new Date();

  const semanasMap = new Map<number, typeof eventos>();
  for (const evento of eventos) {
    const chave = inicioDaSemana(evento.start).getTime();
    semanasMap.set(chave, [...(semanasMap.get(chave) ?? []), evento]);
  }

  const semanas = [...semanasMap.entries()]
    .sort(([a], [b]) => a - b)
    .map(([chave, itens]) => ({ inicioDaSemana: new Date(chave), itens }));

  const pendentes = eventos.filter((evento) => !evento.concluido && evento.end >= agora);
  const atrasados = eventos.filter((evento) => !evento.concluido && evento.end < agora);
  const minutosRestantesEstimados = [...pendentes, ...atrasados].reduce(
    (soma, evento) => soma + Math.max(0, Math.round((evento.end.getTime() - evento.start.getTime()) / 60_000)),
    0
  );

  const diasRestantes = trilha.examDate
    ? Math.ceil((trilha.examDate.getTime() - agora.getTime()) / (1000 * 60 * 60 * 24))
    : null;

  let noRitmo: boolean | null = null;
  if (trilha.examDate) {
    const ultimoEvento = eventos.at(-1);
    // "No ritmo" aqui é uma leitura simples: sem blocos atrasados, e o
    // último bloco já agendado cai dentro do prazo (ou não sobra mais
    // conteúdo pendente nenhum).
    noRitmo = atrasados.length === 0 && (!ultimoEvento || ultimoEvento.start <= trilha.examDate);
  }

  return {
    trilha,
    semanas,
    diasRestantes,
    blocosPendentes: pendentes.length,
    blocosAtrasados: atrasados.length,
    minutosRestantesEstimados,
    noRitmo,
  };
}
