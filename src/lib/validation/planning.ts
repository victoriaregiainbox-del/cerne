import { z } from "zod";

// Validação da camada de cronograma/calendário/metas (src/lib/planning).

export const faixaDisponibilidadeSchema = z.object({
  weekday: z.number().int().min(0).max(6),
  startMinute: z.number().int().min(0).max(1439),
  endMinute: z.number().int().min(1).max(1440),
});

export const atualizarDisponibilidadeSchema = z
  .object({
    horasSemanais: z.number().int().min(0).max(168).nullable().optional(),
    faixas: z.array(faixaDisponibilidadeSchema).max(50),
  })
  .refine((dados) => dados.faixas.every((faixa) => faixa.endMinute > faixa.startMinute), {
    message: "Cada faixa de disponibilidade precisa terminar depois de começar.",
    path: ["faixas"],
  });

export const gerarCronogramaSchema = z.object({
  trackId: z.string().min(1).optional(),
});

export const replanejarSchema = z.object({
  trackId: z.string().min(1).optional(),
});

export const listarEventosPeriodoSchema = z.object({
  inicio: z.string().datetime(),
  fim: z.string().datetime(),
});

export const removerEventosPorPeriodoSchema = z
  .object({
    inicio: z.string().datetime(),
    fim: z.string().datetime(),
  })
  .refine((dados) => new Date(dados.fim) > new Date(dados.inicio), {
    message: "O fim do período precisa vir depois do início.",
    path: ["fim"],
  });

export const criarEventoManualSchema = z.object({
  trackId: z.string().min(1).optional(),
  topicId: z.string().min(1).optional(),
  titulo: z.string().trim().min(2).max(140),
  start: z.string().datetime(),
  end: z.string().datetime(),
});

export const moverEventoSchema = z.object({
  start: z.string().datetime(),
  end: z.string().datetime(),
});

export const marcarEventoConcluidoSchema = z.object({
  concluido: z.boolean(),
});

export const criarMetaSchema = z
  .object({
    trackId: z.string().min(1).optional(),
    period: z.enum(["DIARIA", "SEMANAL", "MENSAL"]),
    metric: z.enum(["TEMPO_MINUTOS", "TOPICOS", "QUESTOES"]),
    targetValue: z.number().positive().max(100000),
    startDate: z.string().datetime(),
    endDate: z.string().datetime(),
  })
  .refine((dados) => new Date(dados.endDate) > new Date(dados.startDate), {
    message: "A data final da meta precisa vir depois da data inicial.",
    path: ["endDate"],
  });

export const atualizarMetaSchema = z.object({
  targetValue: z.number().positive().max(100000).optional(),
  startDate: z.string().datetime().optional(),
  endDate: z.string().datetime().optional(),
});
