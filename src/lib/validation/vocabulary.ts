import { z } from "zod";

export const salvarPalavraVocabularioSchema = z.object({
  word: z.string().trim().min(1).max(120),
  translation: z.string().trim().min(1).max(120),
  sentence: z.string().trim().max(500).optional(),
});

export type DadosSalvarPalavraVocabulario = z.infer<typeof salvarPalavraVocabularioSchema>;
