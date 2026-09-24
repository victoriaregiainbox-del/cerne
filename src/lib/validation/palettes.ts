import { z } from "zod";

export const MAX_PALETAS_POR_PESSOA = 20;
export const MAX_CORES_POR_PALETA = 30;

export const nomePaletaSchema = z
  .string()
  .trim()
  .min(1, "Dê um nome para a paleta.")
  .max(40, "O nome pode ter no máximo 40 letras.");

// Sempre "#rrggbb" (6 dígitos, minúsculo) — a interface normaliza antes de
// enviar (normalizarHex), então qualquer outro formato é dado inválido.
export const corHexSchema = z.string().regex(/^#[0-9a-f]{6}$/, "Cor inválida.");

// "hex" opcional: a paleta pode nascer já com a cor que estava no seletor.
export const criarPaletaSchema = z.object({ nome: nomePaletaSchema, hex: corHexSchema.optional() });
export const renomearPaletaSchema = z.object({ nome: nomePaletaSchema });
export const corDaPaletaSchema = z.object({ hex: corHexSchema });

export type DadosCriarPaleta = z.infer<typeof criarPaletaSchema>;
