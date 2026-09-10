import { google, type calendar_v3 } from "googleapis";

import { prisma } from "@/lib/prisma";
import { obterClienteAutenticado } from "@/lib/google/oauth";

const NOME_CALENDARIO = "Portal de Estudos (Cerne)";

async function obterClienteCalendario(userId: string) {
  const auth = await obterClienteAutenticado(userId);
  return google.calendar({ version: "v3", auth });
}

// O calendário dedicado só é criado na primeira sincronização — não faz
// sentido criar um calendário vazio no Google só por ativar o toggle nas
// configurações.
export async function obterOuCriarCalendarioDeEstudos(userId: string): Promise<string> {
  const integracao = await prisma.googleIntegration.findUnique({ where: { userId } });
  if (integracao?.studyCalendarId) return integracao.studyCalendarId;

  const calendario = await obterClienteCalendario(userId);
  const { data } = await calendario.calendars.insert({
    requestBody: { summary: NOME_CALENDARIO, timeZone: "America/Sao_Paulo" },
  });

  if (!data.id) throw new Error("O Google não devolveu o id do calendário criado.");

  await prisma.googleIntegration.update({
    where: { userId },
    data: { studyCalendarId: data.id },
  });

  return data.id;
}

interface EventoLocal {
  id: string;
  title: string;
  start: Date;
  end: Date;
  googleEventId: string | null;
}

function paraRecursoGoogle(evento: EventoLocal): calendar_v3.Schema$Event {
  return {
    summary: evento.title,
    start: { dateTime: evento.start.toISOString() },
    end: { dateTime: evento.end.toISOString() },
    // Guarda o id do nosso banco na descrição de forma discreta, só como
    // referência cruzada de depuração — a ligação de verdade é o
    // googleEventId salvo em CalendarEvent.
    extendedProperties: { private: { cerneEventId: evento.id } },
  };
}

export async function enviarEventoParaGoogle(userId: string, evento: EventoLocal): Promise<string> {
  const calendario = await obterClienteCalendario(userId);
  const calendarId = await obterOuCriarCalendarioDeEstudos(userId);
  const recurso = paraRecursoGoogle(evento);

  if (evento.googleEventId) {
    const { data } = await calendario.events.update({
      calendarId,
      eventId: evento.googleEventId,
      requestBody: recurso,
    });
    return data.id ?? evento.googleEventId;
  }

  const { data } = await calendario.events.insert({ calendarId, requestBody: recurso });
  if (!data.id) throw new Error("O Google não devolveu o id do evento criado.");
  return data.id;
}

export async function removerEventoDoGoogle(userId: string, googleEventId: string): Promise<void> {
  const calendario = await obterClienteCalendario(userId);
  const calendarId = await obterOuCriarCalendarioDeEstudos(userId);

  try {
    await calendario.events.delete({ calendarId, eventId: googleEventId });
  } catch (erro) {
    // Já foi removido do lado do Google (ex.: a pessoa apagou por lá) —
    // não é um erro real pro nosso lado.
    const status = (erro as { code?: number })?.code;
    if (status !== 404 && status !== 410) throw erro;
  }
}

export interface MudancaGoogle {
  googleEventId: string;
  titulo: string;
  inicio: Date | null;
  fim: Date | null;
  cancelado: boolean;
}

export interface ResultadoListaMudancas {
  mudancas: MudancaGoogle[];
  novoSyncToken: string | null;
}

// Busca só o que mudou desde a última sincronização (usando o syncToken
// que o próprio Google devolve) — isso é o que substitui, em modo consulta
// periódica, o que um webhook faria por notificação. Se o token expirou
// (o Google devolve 410), refaz uma sincronização completa do zero.
export async function listarMudancasDoGoogle(userId: string): Promise<ResultadoListaMudancas> {
  const calendario = await obterClienteCalendario(userId);
  const calendarId = await obterOuCriarCalendarioDeEstudos(userId);
  const integracao = await prisma.googleIntegration.findUnique({ where: { userId } });

  async function buscarPagina(syncToken?: string | null) {
    const mudancas: MudancaGoogle[] = [];
    let pageToken: string | undefined;
    let novoSyncToken: string | null = null;

    do {
      const { data } = await calendario.events.list({
        calendarId,
        syncToken: syncToken ?? undefined,
        pageToken,
        showDeleted: true,
        singleEvents: true,
      });

      for (const item of data.items ?? []) {
        if (!item.id) continue;
        mudancas.push({
          googleEventId: item.id,
          titulo: item.summary ?? "(sem título)",
          inicio: item.start?.dateTime ? new Date(item.start.dateTime) : null,
          fim: item.end?.dateTime ? new Date(item.end.dateTime) : null,
          cancelado: item.status === "cancelled",
        });
      }

      pageToken = data.nextPageToken ?? undefined;
      if (data.nextSyncToken) novoSyncToken = data.nextSyncToken;
    } while (pageToken);

    return { mudancas, novoSyncToken };
  }

  try {
    return await buscarPagina(integracao?.syncToken);
  } catch (erro) {
    const status = (erro as { code?: number })?.code;
    if (status === 410) {
      // Token expirado ou primeira sincronização: busca tudo de novo.
      return buscarPagina(null);
    }
    throw erro;
  }
}
