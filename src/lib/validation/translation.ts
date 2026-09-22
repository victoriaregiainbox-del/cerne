import { z } from "zod";

const idiomaSchema = z.enum(["en", "pt"]);

export const traduzirPalavraSchema = z.object({
  texto: z.string().trim().min(1).max(80),
  idiomaOrigem: idiomaSchema,
  idiomaDestino: idiomaSchema,
});

export const traduzirTextoSchema = z.object({
  texto: z.string().trim().min(1).max(4000),
  idiomaOrigem: idiomaSchema,
  idiomaDestino: idiomaSchema,
});

export type DadosTraduzirPalavra = z.infer<typeof traduzirPalavraSchema>;
export type DadosTraduzirTexto = z.infer<typeof traduzirTextoSchema>;
