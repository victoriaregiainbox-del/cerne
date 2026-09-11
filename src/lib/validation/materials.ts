import { z } from "zod";

// Validação da biblioteca de materiais. O arquivo em si (para PDF/IMAGEM) não
// passa por aqui — vem como FormData na Server Action e é validado à parte
// (tipo MIME e tamanho), porque Zod não é o lugar natural pra validar um File.

export const TAMANHO_MAXIMO_ARQUIVO_BYTES = 15 * 1024 * 1024; // 15MB

export const TIPOS_MIME_PDF = ["application/pdf"] as const;
export const TIPOS_MIME_IMAGEM = ["image/png", "image/jpeg", "image/webp"] as const;

export const camposMaterialSchema = z.object({
  titulo: z.string().trim().min(1, "Dê um título para o material.").max(200),
  descricao: z.string().trim().max(1000).optional(),
});

export const criarMaterialComLinkSchema = camposMaterialSchema.extend({
  url: z.string().trim().url("Informe um endereço (URL) válido.").max(2000),
});

export const atualizarMaterialSchema = z.object({
  titulo: z.string().trim().min(1, "Dê um título para o material.").max(200).optional(),
  descricao: z.string().trim().max(1000).nullable().optional(),
  url: z.string().trim().url("Informe um endereço (URL) válido.").max(2000).optional(),
});

export type DadosCriarMaterialComLink = z.infer<typeof criarMaterialComLinkSchema>;
export type DadosAtualizarMaterial = z.infer<typeof atualizarMaterialSchema>;
