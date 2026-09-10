import { prisma } from "@/lib/prisma";
import {
  enviarEventoParaGoogle,
  listarMudancasDoGoogle,
} from "@/lib/google/calendar";

// Traduz os erros mais comuns da API do Google para uma frase que a pessoa
// realmente entende — nunca deixamos um erro cru na tela, como exige o
// briefing.
export function traduzirErroGoogle(erro: unknown): string {
  const mensagem = erro instanceof Error ? erro.message : String(erro);
  const codigo = (erro as { code?: number })?.code;

  if (mensagem.includes("invalid_grant") || codigo === 401) {
    return "Sua permissão de acesso ao Google expirou ou foi revogada. Reconecte sua conta nas configurações.";
  }
  if (codigo === 403) {
    return "O Google recusou a sincronização (permissão insuficiente). Reconecte sua conta e aceite os acessos pedidos.";
  }
  if (codigo === 429) {
    return "O Google limitou temporariamente as sincronizações. Tente de novo em alguns minutos.";
  }
  if (mensagem.includes("fetch failed") || mensagem.includes("ENOTFOUND") || mensagem.includes("ECONNRESET")) {
    return "Não foi possível conectar ao Google agora. Verifique sua internet e tente de novo.";
  }
  return "Não foi possível sincronizar com o Google Calendar agora. Tente de novo mais tarde.";
}

export interface ResultadoSincronizacao {
  enviados: number;
  recebidos: number;
  removidosLocalmente: number;
}

// Sincronização periódica de duas vias — a "reserva" que o briefing pede
// quando não há webhook disponível (webhook exige uma URL pública, que só
// existe depois do site publicado; até lá, isso roda sob demanda e quando
// a pessoa abre o calendário).
//
// Limitação conhecida e documentada em DECISOES.md: um bloco excluído
// dentro do próprio Cerne não é removido do Google automaticamente nesta
// versão — só criações e reagendamentos propagam nos dois sentidos por
// enquanto.
export async function sincronizarAgora(userId: string): Promise<ResultadoSincronizacao> {
  const integracao = await prisma.googleIntegration.findUnique({ where: { userId } });
  if (!integracao?.calendarEnabled) {
    throw new Error("A sincronização com o Google Calendar não está ativada.");
  }

  try {
    const referenciaUltimaSincronizacao = integracao.lastSyncAt ?? new Date(0);

    // 1. Envia pro Google o que é novo ou mudou no Cerne desde a última vez.
    const pendentes = await prisma.calendarEvent.findMany({
      where: {
        userId,
        source: "PORTAL",
        OR: [{ googleEventId: null }, { updatedAt: { gt: referenciaUltimaSincronizacao } }],
      },
    });

    let enviados = 0;
    for (const evento of pendentes) {
      try {
        const googleEventId = await enviarEventoParaGoogle(userId, evento);
        await prisma.calendarEvent.update({
          where: { id: evento.id },
          data: { googleEventId, syncStatus: "SINCRONIZADO", lastSyncError: null },
        });
        enviados += 1;
      } catch (erroDoEvento) {
        await prisma.calendarEvent.update({
          where: { id: evento.id },
          data: { syncStatus: "ERRO", lastSyncError: traduzirErroGoogle(erroDoEvento) },
        });
      }
    }

    // 2. Traz do Google o que mudou lá (edição, exclusão, ou um evento
    // criado direto no calendário "Portal de Estudos" pela pessoa).
    const { mudancas, novoSyncToken } = await listarMudancasDoGoogle(userId);

    let recebidos = 0;
    let removidosLocalmente = 0;

    for (const mudanca of mudancas) {
      const eventoLocal = await prisma.calendarEvent.findUnique({
        where: { googleEventId: mudanca.googleEventId },
      });

      if (mudanca.cancelado) {
        if (eventoLocal) {
          await prisma.calendarEvent.delete({ where: { id: eventoLocal.id } });
          removidosLocalmente += 1;
        }
        continue;
      }

      if (!mudanca.inicio || !mudanca.fim) continue;

      if (eventoLocal) {
        await prisma.calendarEvent.update({
          where: { id: eventoLocal.id },
          data: {
            title: mudanca.titulo,
            start: mudanca.inicio,
            end: mudanca.fim,
            syncStatus: "SINCRONIZADO",
            lastSyncError: null,
          },
        });
      } else {
        await prisma.calendarEvent.create({
          data: {
            userId,
            title: mudanca.titulo,
            start: mudanca.inicio,
            end: mudanca.fim,
            source: "GOOGLE",
            googleEventId: mudanca.googleEventId,
            syncStatus: "SINCRONIZADO",
          },
        });
      }
      recebidos += 1;
    }

    await prisma.googleIntegration.update({
      where: { userId },
      data: {
        syncToken: novoSyncToken ?? undefined,
        lastSyncAt: new Date(),
        lastSyncError: null,
      },
    });

    return { enviados, recebidos, removidosLocalmente };
  } catch (erro) {
    const mensagem = traduzirErroGoogle(erro);
    await prisma.googleIntegration.update({
      where: { userId },
      data: { lastSyncError: mensagem },
    });
    throw new Error(mensagem);
  }
}

// Sincroniza só se já faz um tempo desde a última vez — chamado ao abrir o
// calendário, pra manter os dados razoavelmente atualizados sem gastar a
// cota da API a cada clique.
export async function sincronizarSeNecessario(userId: string, intervaloMinimoMinutos = 5) {
  const integracao = await prisma.googleIntegration.findUnique({ where: { userId } });
  if (!integracao?.calendarEnabled) return null;

  const ultimaVez = integracao.lastSyncAt?.getTime() ?? 0;
  const passouTempoSuficiente = Date.now() - ultimaVez > intervaloMinimoMinutos * 60000;
  if (!passouTempoSuficiente) return null;

  try {
    return await sincronizarAgora(userId);
  } catch {
    // Falha silenciosa aqui: isso roda "de fundo" ao abrir a página, e o
    // erro já fica salvo em lastSyncError pra aparecer na tela de
    // configurações. Não vale travar a navegação por causa disso.
    return null;
  }
}
