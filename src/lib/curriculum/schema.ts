import { z } from "zod";

// Estrutura de um currículo completo: Eixo -> Módulo -> Tópico (-> Subtópico).
// É o formato que tanto a biblioteca curada quanto a geração por IA
// precisam produzir, e o que o validador de profundidade (validator.ts)
// audita antes de qualquer estrutura chegar à pessoa usuária.

export const NIVEL_COGNITIVO = [
  "LEMBRAR",
  "ENTENDER",
  "APLICAR",
  "ANALISAR",
  "AVALIAR",
  "CRIAR",
] as const;

export const DIFICULDADE = [
  "INTRODUTORIO",
  "BASICO",
  "INTERMEDIARIO",
  "AVANCADO",
  "ESPECIALISTA",
] as const;

export const TIPO_EXERCICIO = [
  "PRATICA",
  "QUESTAO",
  "PROJETO",
  "LEITURA",
  "FLASHCARD",
] as const;

export const NIVEL_ESTUDO = [
  "FUNDAMENTOS",
  "INTERMEDIARIO",
  "AVANCADO",
  "ESPECIALIZACAO",
] as const;

const termoGlossarioSchema = z.object({
  termo: z.string().min(1).max(80),
  definicao: z.string().min(10).max(400),
});

const topicoBaseSchema = z.object({
  titulo: z.string().min(2).max(140),
  descricao: z.string().min(10).max(500).optional(),
  cargaHorariaMinutos: z.number().int().min(5).max(600).optional(),
});

export type Topico = z.infer<typeof topicoBaseSchema> & {
  subtopicos?: Topico[];
};

export const topicoSchema: z.ZodType<Topico> = topicoBaseSchema.extend({
  subtopicos: z.lazy(() => z.array(topicoSchema)).optional(),
});

export const moduloSchema = z.object({
  titulo: z.string().min(2).max(140),
  descricao: z.string().min(20).max(600),
  nivelCognitivo: z.enum(NIVEL_COGNITIVO),
  dificuldade: z.enum(DIFICULDADE),
  cargaHorariaEstimadaMinutos: z.number().int().min(30).max(3000),
  objetivosAprendizagem: z.array(z.string().min(15).max(300)).min(3).max(10),
  preRequisitos: z.array(z.string().min(2).max(140)).max(10),
  errosComuns: z.array(z.string().min(10).max(300)).min(2).max(10),
  criterioDominio: z.string().min(20).max(500),
  tiposExercicio: z.array(z.enum(TIPO_EXERCICIO)).min(2),
  glossario: z.array(termoGlossarioSchema).min(3).max(30),
  topicos: z.array(topicoSchema).min(5).max(20),
});

export const eixoSchema = z.object({
  titulo: z.string().min(2).max(140),
  descricao: z.string().min(20).max(500),
  nivel: z.enum(NIVEL_ESTUDO),
  ordem: z.number().int().min(0),
  modulos: z.array(moduloSchema).min(4).max(12),
});

export const curriculoBlueprintSchema = z.object({
  titulo: z.string().min(2).max(140),
  descricao: z.string().min(30).max(800),
  area: z.string().min(2).max(140),
  eixos: z.array(eixoSchema).min(4).max(8),
  projetosPraticos: z.array(z.string().min(10).max(300)).min(3).max(20),
});

export type TermoGlossario = z.infer<typeof termoGlossarioSchema>;
export type Modulo = z.infer<typeof moduloSchema>;
export type Eixo = z.infer<typeof eixoSchema>;
export type CurriculoBlueprint = z.infer<typeof curriculoBlueprintSchema>;
