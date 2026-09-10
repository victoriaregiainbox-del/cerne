import { z } from "zod";

export const criarBaralhoSchema = z.object({
  titulo: z.string().trim().min(2).max(140),
  moduleId: z.string().optional(),
});

export const criarFlashcardSchema = z.object({
  tipo: z.enum(["BASICO", "CLOZE", "IMAGEM", "CODIGO"]),
  frente: z.string().trim().min(1).max(2000),
  verso: z.string().trim().min(1).max(2000),
  linguagemCodigo: z.string().trim().max(40).optional(),
  urlImagem: z.string().trim().url().max(2000).optional(),
});

export const atualizarFlashcardSchema = criarFlashcardSchema.partial();
