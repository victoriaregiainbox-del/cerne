import Anthropic from "@anthropic-ai/sdk";

// Cliente Anthropic compartilhado — usado pelo gerador de currículo
// (src/lib/curriculum/generate-with-ai.ts) e pelo assistente de estudos
// (src/lib/assistant). Centralizado aqui pra não duplicar a checagem de
// chave ausente em dois lugares.
export const MODELO_PADRAO = "claude-sonnet-5";

export function obterClienteAnthropic(): Anthropic {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error(
      "ANTHROPIC_API_KEY não configurada. Ela é necessária para gerar currículos fora da biblioteca curada e para o assistente de estudos."
    );
  }
  return new Anthropic({ apiKey });
}
