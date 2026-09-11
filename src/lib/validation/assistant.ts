import { z } from "zod";

// Validação das mensagens do assistente de estudos. O histórico da
// conversa vive só no cliente (não é persistido — "sessão atual" no
// pedido original), então cada chamada manda a conversa inteira de novo;
// os limites abaixo existem pra não deixar alguém montar uma requisição
// gigante sem querer (ou de propósito).

export const TIPOS_MIME_IMAGEM_ASSISTENTE = ["image/png", "image/jpeg", "image/webp", "image/gif"] as const;
export const TAMANHO_MAXIMO_IMAGEM_BYTES = 5 * 1024 * 1024; // 5MB — mesma ordem de grandeza recomendada pela própria Anthropic para imagens de entrada.
export const MAXIMO_MENSAGENS_POR_REQUISICAO = 30;
export const TAMANHO_MAXIMO_TEXTO = 4000;

const imagemMensagemSchema = z.object({
  base64: z.string().min(1),
  mediaType: z.enum(TIPOS_MIME_IMAGEM_ASSISTENTE),
});

export const mensagemAssistenteSchema = z.object({
  role: z.enum(["user", "assistant"]),
  texto: z.string().trim().max(TAMANHO_MAXIMO_TEXTO),
  imagem: imagemMensagemSchema.optional(),
});

export const enviarMensagemSchema = z.object({
  mensagens: z.array(mensagemAssistenteSchema).min(1).max(MAXIMO_MENSAGENS_POR_REQUISICAO),
});

export type MensagemAssistente = z.infer<typeof mensagemAssistenteSchema>;
export type DadosEnviarMensagem = z.infer<typeof enviarMensagemSchema>;

// Base64 cru é ~33% maior que o arquivo original — decodificar pra checar
// o tamanho real em bytes, não confiar no tamanho já reportado pelo
// cliente (que só valida a seleção do arquivo, não a requisição em si).
export function tamanhoRealDoBase64(base64: string): number {
  const semPrefixo = base64.includes(",") ? base64.slice(base64.indexOf(",") + 1) : base64;
  const preenchimento = semPrefixo.endsWith("==") ? 2 : semPrefixo.endsWith("=") ? 1 : 0;
  return Math.floor((semPrefixo.length * 3) / 4) - preenchimento;
}
