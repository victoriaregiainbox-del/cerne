import type { TIPOS_MIME_IMAGEM_ASSISTENTE } from "@/lib/validation/assistant";

export type TipoMimeImagemAssistente = (typeof TIPOS_MIME_IMAGEM_ASSISTENTE)[number];

export interface ImagemDeMensagem {
  /** Base64 sem o prefixo "data:...;base64," — formato que a rota espera. */
  base64: string;
  mediaType: TipoMimeImagemAssistente;
  /** Data URL completa (com prefixo), usada só para exibir a miniatura no cliente. */
  previewUrl: string;
  nomeArquivo: string;
}

export interface MensagemChat {
  id: string;
  role: "user" | "assistant";
  texto: string;
  imagem?: ImagemDeMensagem;
}
