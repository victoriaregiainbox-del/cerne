import type Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";

import { obterClienteAnthropic } from "@/lib/ai/anthropic-client";
import type { Idioma, ResultadoTraducaoPalavra } from "@/lib/translation/types";

// Modelo mais rápido/barato: entrada e saída curtas, tarefa fechada (um
// esquema fixo de JSON) — não precisa do raciocínio do modelo padrão usado
// para gerar currículos.
const MODELO_DICIONARIO = "claude-haiku-4-5-20251001";

const NOME_DA_FERRAMENTA = "registrar_traducao_palavra";

const resultadoSchema = z.object({
  traducaoPrincipal: z.string().min(1).max(120),
  alternativas: z.array(z.string().min(1).max(120)).max(3),
  classeGramatical: z.string().min(1).max(40),
  exemplo: z.string().min(1).max(240),
  idiomaDetectado: z.enum(["en", "pt"]),
});

function paraJsonSchema(schema: z.ZodType): Record<string, unknown> {
  const jsonSchema = z.toJSONSchema(schema, { target: "draft-7" }) as Record<string, unknown>;
  delete jsonSchema.$schema;
  return jsonSchema;
}

const NOMES_IDIOMA: Record<Idioma, string> = { en: "inglês", pt: "português do Brasil" };

// Tradução "estilo dicionário" de uma palavra ou expressão curta: além da
// tradução, devolve classe gramatical, até 3 alternativas e um exemplo de
// uso — dado que um tradutor puro (DeepL/Google) não retorna.
export async function traduzirPalavraComClaude(
  texto: string,
  idiomaOrigem: Idioma,
  idiomaDestino: Idioma
): Promise<ResultadoTraducaoPalavra> {
  const cliente = obterClienteAnthropic();

  const resposta = await cliente.messages.create({
    model: MODELO_DICIONARIO,
    max_tokens: 500,
    system:
      "Você é um dicionário bilíngue inglês↔português do Brasil, usado num portal de estudos. " +
      "Responda sempre só com a ferramenta pedida, com dados curtos e diretos.",
    messages: [
      {
        role: "user",
        content:
          `Traduza "${texto}" de ${NOMES_IDIOMA[idiomaOrigem]} para ${NOMES_IDIOMA[idiomaDestino]}.\n\n` +
          `Devolva: a tradução principal; até 3 traduções alternativas (menos se não houver ambiguidade real — nunca invente alternativas artificiais); ` +
          `a classe gramatical da palavra no idioma de origem, em português (ex.: "substantivo", "verbo", "adjetivo"); ` +
          `uma frase curta de exemplo usando a palavra no idioma de origem; ` +
          `e o idioma que você detectou de fato no texto de entrada ("en" ou "pt") — se o texto já estiver no idioma de destino, detecte isso e traduza mesmo assim para o idioma pedido.`,
      },
    ],
    tools: [
      {
        name: NOME_DA_FERRAMENTA,
        description: "Recebe a tradução estruturada de uma palavra ou expressão curta.",
        input_schema: paraJsonSchema(resultadoSchema) as Anthropic.Tool["input_schema"],
      },
    ],
    tool_choice: { type: "tool", name: NOME_DA_FERRAMENTA },
  });

  const bloco = resposta.content.find((item): item is Anthropic.ToolUseBlock => item.type === "tool_use");
  if (!bloco) throw new Error("A IA não retornou uma tradução estruturada.");

  return resultadoSchema.parse(bloco.input);
}
