import { z } from "zod";

import {
  DIFICULDADE,
  NIVEL_COGNITIVO,
  NIVEL_ESTUDO,
  TIPO_EXERCICIO,
} from "@/lib/curriculum/schema";

// Validação para criação/edição MANUAL de estrutura. Deliberadamente mais
// permissiva que o schema usado na geração por IA (curriculum/schema.ts):
// ali o padrão mínimo de riqueza é obrigatório porque é conteúdo que o
// sistema promete ter revisado; aqui é a própria pessoa escrevendo a sua
// trilha, e o formulário só sugere os campos ricos, não pode travar a
// pessoa por não preencher tudo de uma vez.

export const criarTrilhaVaziaSchema = z.object({
  titulo: z.string().trim().min(2).max(140),
  descricao: z.string().trim().max(800).optional(),
});

export const atualizarTrilhaSchema = z.object({
  titulo: z.string().trim().min(2).max(140).optional(),
  descricao: z.string().trim().max(800).nullable().optional(),
  cor: z.string().trim().min(2).max(40).optional(),
  nivelAtual: z.enum(NIVEL_ESTUDO).optional(),
  dataProva: z.string().datetime().nullable().optional(),
  horasSemanais: z.number().int().min(0).max(168).nullable().optional(),
  status: z.enum(["ATIVA", "ARQUIVADA"]).optional(),
});

export const criarEixoSchema = z.object({
  titulo: z.string().trim().min(2).max(140),
  descricao: z.string().trim().max(500).optional(),
});

export const atualizarEixoSchema = z.object({
  titulo: z.string().trim().min(2).max(140).optional(),
  descricao: z.string().trim().max(500).nullable().optional(),
});

export const criarModuloSchema = z.object({
  titulo: z.string().trim().min(2).max(140),
  descricao: z.string().trim().max(600).optional(),
  nivelCognitivo: z.enum(NIVEL_COGNITIVO).optional(),
  dificuldade: z.enum(DIFICULDADE).optional(),
  cargaHorariaEstimadaMinutos: z.number().int().min(0).max(3000).optional(),
  objetivosAprendizagem: z.array(z.string().trim().min(1).max(300)).optional(),
  errosComuns: z.array(z.string().trim().min(1).max(300)).optional(),
  criterioDominio: z.string().trim().max(500).optional(),
  tiposExercicio: z.array(z.enum(TIPO_EXERCICIO)).optional(),
  glossario: z
    .array(z.object({ termo: z.string().trim().min(1).max(80), definicao: z.string().trim().min(1).max(400) }))
    .optional(),
  preRequisitosIds: z.array(z.string()).optional(),
});

export const atualizarModuloSchema = criarModuloSchema.partial();

export const marcarModuloEstudadoSchema = z.object({
  estudado: z.boolean(),
});

export const criarTopicoSchema = z.object({
  titulo: z.string().trim().min(2).max(140),
  descricao: z.string().trim().max(500).optional(),
  cargaHorariaMinutos: z.number().int().min(0).max(600).optional(),
  parentTopicId: z.string().optional(),
});

export const atualizarTopicoSchema = z.object({
  titulo: z.string().trim().min(2).max(140).optional(),
  descricao: z.string().trim().max(500).nullable().optional(),
  cargaHorariaMinutos: z.number().int().min(0).max(600).nullable().optional(),
  status: z.enum(["NAO_INICIADO", "ESTUDANDO", "CONCLUIDO", "PRECISA_REVISAR", "DOMINADO"]).optional(),
});

export const reordenarSchema = z.object({
  ids: z.array(z.string()).min(1),
});
