import { z } from "zod";

import { obterClienteOpenAI } from "@/lib/ai/openai-client";
import type { Idioma, ResultadoTraducaoPalavra } from "@/lib/translation/types";

// Modelo mais rápido/barato da OpenAI: entrada e saída curtas, tarefa
// fechada (um esquema fixo de JSON) — não precisa do modelo maior usado
// pelo assistente de estudos.
const MODELO_DICIONARIO = "gpt-4o-mini";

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
  jsonSchema.additionalProperties = false;
  return jsonSchema;
}

const NOMES_IDIOMA: Record<Idioma, string> = { en: "inglês", pt: "português do Brasil" };

// Tradução "estilo dicionário" de uma palavra ou expressão curta: além da
// tradução, devolve classe gramatical, até 3 alternativas e um exemplo de
// uso — dado que um tradutor puro (DeepL/Google) não retorna.
export async function traduzirPalavraComOpenAI(
  texto: string,
  idiomaOrigem: Idioma,
  idiomaDestino: Idioma
): Promise<ResultadoTraducaoPalavra> {
  const cliente = obterClienteOpenAI();

  const resposta = await cliente.chat.completions.create({
    model: MODELO_DICIONARIO,
    messages: [
      {
        role: "system",
        content:
          "Você é um dicionário bilíngue inglês↔português do Brasil, usado num portal de estudos. " +
          "Responda sempre só com o JSON pedido, com dados curtos e diretos.",
      },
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
    response_format: {
      type: "json_schema",
      json_schema: {
        name: "traducao_palavra",
        strict: true,
        schema: paraJsonSchema(resultadoSchema),
      },
    },
  });

  const conteudo = resposta.choices[0]?.message?.content;
  if (!conteudo) throw new Error("A IA não retornou uma tradução estruturada.");

  return resultadoSchema.parse(JSON.parse(conteudo));
}
