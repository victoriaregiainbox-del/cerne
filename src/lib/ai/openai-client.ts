import OpenAI from "openai";

// Cliente da OpenAI, usado só pelo assistente de estudos
// (src/lib/assistant/service.ts). O gerador de currículo continua na
// Anthropic (src/lib/ai/anthropic-client.ts) — são dois fornecedores de IA
// separados no projeto, por escolha explícita da usuária para o
// assistente, não uma migração de tudo para a OpenAI.
export const MODELO_ASSISTENTE = "gpt-4o";

export function obterClienteOpenAI(): OpenAI {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) {
    throw new Error("OPENAI_API_KEY não configurada. Ela é necessária para o assistente de estudos.");
  }
  return new OpenAI({ apiKey });
}
