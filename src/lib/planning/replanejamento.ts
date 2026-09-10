import { prisma } from "@/lib/prisma";
import {
  normalizarDisponibilidade,
  planejarCronograma,
  type BlocoDeEstudo,
} from "@/lib/planning/generator";

// Replanejamento automático: encontra blocos PORTAL que já passaram sem
// serem marcados como concluídos e os realoca para os próximos horários
// livres. Decisão de design: em vez de apagar o evento atrasado e criar um
// novo, atualizamos o start/end do CalendarEvent existente — preserva o id
// (relevante se algum dia esse evento acabar sincronizado com o Google
// Calendar) e não deixa lixo de eventos "fantasma" no histórico. O tom é
// deliberadamente neutro: isso não é uma falha da pessoa, é só reorganizar
// a agenda.

export interface ResumoReplanejamento {
  blocosRemanejados: number;
  blocosNaoRealocados: number;
  dataPrevisaoConclusao: Date | null;
  mensagem?: string;
}

export async function replanejar(userId: string, opcoes: { trackId?: string } = {}): Promise<ResumoReplanejamento> {
  const agora = new Date();

  const atrasados = await prisma.calendarEvent.findMany({
    where: {
      userId,
      source: "PORTAL",
      concluido: false,
      end: { lt: agora },
      trackId: opcoes.trackId || undefined,
    },
    orderBy: { start: "asc" },
  });

  if (atrasados.length === 0) {
    return {
      blocosRemanejados: 0,
      blocosNaoRealocados: 0,
      dataPrevisaoConclusao: null,
      mensagem: "Nenhum bloco atrasado — seu cronograma está em dia.",
    };
  }

  const usuario = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: { availability: true, weeklyHoursAvailable: true },
  });
  const disponibilidade = normalizarDisponibilidade(usuario.availability);
  if (disponibilidade.length === 0) {
    throw new Error(
      "Você ainda não declarou nenhuma disponibilidade semanal. Configure seus horários livres antes de replanejar."
    );
  }

  const idsAtrasados = atrasados.map((evento) => evento.id);
  const [eventosFuturos, trilhasEnvolvidas] = await Promise.all([
    prisma.calendarEvent.findMany({
      where: { userId, end: { gte: agora }, id: { notIn: idsAtrasados } },
      select: { start: true, end: true },
    }),
    prisma.track.findMany({
      where: { id: { in: [...new Set(atrasados.map((e) => e.trackId).filter((id): id is string => Boolean(id)))] } },
      select: { id: true, weeklyHours: true },
    }),
  ]);

  const limiteSemanalPorTrilha: Record<string, number | null> = {};
  for (const trilha of trilhasEnvolvidas) {
    const horasSemanais = trilha.weeklyHours ?? usuario.weeklyHoursAvailable ?? null;
    limiteSemanalPorTrilha[trilha.id] = horasSemanais != null ? horasSemanais * 60 : null;
  }

  const blocos: BlocoDeEstudo[] = atrasados.map((evento) => ({
    eventoExistenteId: evento.id,
    moduleId: null,
    topicId: evento.topicId,
    trackId: evento.trackId ?? "sem-trilha",
    titulo: evento.title,
    minutos: Math.max(1, Math.round((evento.end.getTime() - evento.start.getTime()) / 60_000)),
  }));

  const resultado = planejarCronograma({
    blocos,
    disponibilidade,
    inicio: agora,
    dataAlvo: null,
    ocupados: eventosFuturos,
    limiteSemanalPorTrilha,
  });

  await Promise.all(
    resultado.eventosPropostos.map(({ bloco, start, end }) =>
      prisma.calendarEvent.update({
        where: { id: bloco.eventoExistenteId! },
        data: { start, end },
      })
    )
  );

  return {
    blocosRemanejados: resultado.eventosPropostos.length,
    blocosNaoRealocados: resultado.blocosNaoAlocados.length,
    dataPrevisaoConclusao: resultado.dataPrevisaoConclusao,
    mensagem:
      resultado.blocosNaoAlocados.length > 0
        ? "Alguns blocos ainda não encontraram um horário livre — talvez valha ajustar sua disponibilidade."
        : undefined,
  };
}
