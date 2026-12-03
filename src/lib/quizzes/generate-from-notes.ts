import OpenAI from "openai";
import { z } from "zod";

import { obterClienteOpenAI } from "@/lib/ai/openai-client";
import {
  converterQuestaoGerada,
  paraJsonSchema,
  questaoGeradaSchema,
  validarConsistencia,
  type QuestaoPronta,
} from "@/lib/quizzes/generate-with-ai";

// Gera questões a partir do TEXTO das anotações da pessoa (e não só do título
// dos tópicos, como em generate-with-ai.ts). Usa a OpenAI — a mesma chave do
// assistente de estudos, que já está configurada e funcionando no site.
const MODELO_QUESTOES_DAS_ANOTACOES = "gpt-4o";
const MAX_TENTATIVAS = 2;

// Limites de texto enviados à IA: o bastante pra cobrir um curso inteiro de
// anotações sem estourar a janela de contexto nem o custo de uma chamada.
export const MAX_CARACTERES_POR_ANOTACAO = 12_000;
export const MAX_CARACTERES_TOTAL = 60_000;

export const QUANTIDADES_DE_QUESTOES = [5, 10, 15] as const;

// Erro com mensagem já pensada pra ser mostrada à pessoa.
export class ErroGeracaoQuestoes extends Error {
  constructor(mensagem: string) {
    super(mensagem);
    this.name = "ErroGeracaoQuestoes";
  }
}

// Em produção o Next esconde a mensagem de erros lançados por server actions,
// então a action devolve o texto pronto em vez de deixar o erro subir.
export function traduzirErroGeracao(erro: unknown): string {
  if (erro instanceof ErroGeracaoQuestoes) return erro.message;
  if (erro instanceof Error && erro.name === "ErroPermissao") return erro.message;
  if (erro instanceof OpenAI.APIError) {
    if (erro.status === 401) {
      return "A IA ainda não foi configurada neste site (chave inválida). Avise quem administra o Cerne.";
    }
    if (erro.status === 429) {
      return "A IA está sobrecarregada agora. Tente de novo em alguns instantes.";
    }
  }
  if (erro instanceof Error && erro.message.includes("OPENAI_API_KEY")) {
    return "A IA ainda não foi configurada neste site (falta a chave). Avise quem administra o Cerne.";
  }
  return "Não consegui gerar as questões agora. Tente de novo em instantes.";
}

export interface AnotacaoParaQuestoes {
  titulo: string;
  texto: string;
  moduleId: string | null;
}

export interface QuestaoDeAnotacao extends QuestaoPronta {
  // Módulo da anotação em que a questão se baseou (null se a anotação não
  // pertence a nenhum módulo).
  moduleId: string | null;
}

// Junta as anotações no texto enviado à IA, cada uma numerada ("Anotação 3")
// para a IA poder dizer em qual se baseou. Corta anotações muito longas e
// para de incluir quando o total passa do limite (as mais recentes vêm
// primeiro, então as mais antigas são as que ficam de fora).
export function montarTextoDasAnotacoes(anotacoes: AnotacaoParaQuestoes[]): {
  texto: string;
  usadas: AnotacaoParaQuestoes[];
  truncado: boolean;
} {
  const usadas: AnotacaoParaQuestoes[] = [];
  const blocos: string[] = [];
  let total = 0;
  let truncado = false;

  for (const anotacao of anotacoes) {
    if (!anotacao.texto.trim()) continue;

    let texto = anotacao.texto;
    if (texto.length > MAX_CARACTERES_POR_ANOTACAO) {
      texto = texto.slice(0, MAX_CARACTERES_POR_ANOTACAO);
      truncado = true;
    }
    if (total + texto.length > MAX_CARACTERES_TOTAL) {
      truncado = true;
      break;
    }

    usadas.push(anotacao);
    blocos.push(`### Anotação ${usadas.length}: ${anotacao.titulo}\n${texto}`);
    total += texto.length;
  }

  return { texto: blocos.join("\n\n"), usadas, truncado };
}

const REGRAS = `
Você é o gerador de questões do Cerne, um portal de estudos brasileiro.
Você recebe as ANOTAÇÕES que a própria pessoa fez ao estudar e cria questões
de revisão baseadas SOMENTE no que está escrito nelas — nunca invente fatos
que as anotações não trazem. As questões devem exigir que a pessoa lembre ou
entenda o conteúdo, não apenas copiar uma frase. Cada questão precisa de uma
explicação (gabarito comentado) que ensine algo, citando o que a anotação diz.
Se uma anotação trouxer uma pergunta com gabarito, você pode reaproveitá-la ou
adaptá-la. Varie os 4 tipos (múltipla escolha, verdadeiro ou falso, resposta
curta, associação) e distribua as questões entre as anotações. Para múltipla
escolha, as alternativas erradas precisam ser plausíveis. Em resposta curta, a
resposta esperada é um termo curto e inequívoco (uma ou duas palavras, sem
pontuação final), porque a correção compara o texto digitado. Escreva em português
do Brasil, mantendo termos técnicos e trechos de código como estão. Responda só
com a ferramenta pedida.
`.trim();

export function criarSchemaDaLista(quantidade: number) {
  const questaoComOrigem = questaoGeradaSchema.extend({
    // Número da anotação ("Anotação 2") em que a questão se baseou.
    anotacao: z.number().int().min(1).optional(),
  });
  return z.object({ questoes: z.array(questaoComOrigem).min(1).max(quantidade) });
}

export async function gerarQuestoesDasAnotacoes(entrada: {
  trilhaTitulo: string;
  escopo: string;
  anotacoes: AnotacaoParaQuestoes[];
  quantidade: number;
}): Promise<{ questoes: QuestaoDeAnotacao[]; anotacoesUsadas: number; truncado: boolean }> {
  const { texto, usadas, truncado } = montarTextoDasAnotacoes(entrada.anotacoes);
  if (usadas.length === 0) {
    throw new ErroGeracaoQuestoes("Não encontrei anotações com texto para gerar questões.");
  }

  const cliente = obterClienteOpenAI();
  const ferramenta = "gerar_questoes";
  const schemaDaLista = criarSchemaDaLista(entrada.quantidade);
  let ultimoErro: unknown;

  for (let tentativa = 1; tentativa <= MAX_TENTATIVAS; tentativa++) {
    const feedback =
      ultimoErro instanceof Error
        ? `\n\nA tentativa anterior falhou nesta validação: ${ultimoErro.message}. Corrija isso.`
        : "";

    const resposta = await cliente.chat.completions.create({
      model: MODELO_QUESTOES_DAS_ANOTACOES,
      max_tokens: 8000,
      messages: [
        { role: "system", content: REGRAS },
        {
          role: "user",
          content: `Trilha: "${entrada.trilhaTitulo}". Escopo: ${entrada.escopo}.

Anotações da pessoa:

${texto}

Gere até ${entrada.quantidade} questões de revisão baseadas nessas anotações (menos, se o conteúdo for curto — não encha de questões repetidas). Para múltipla escolha, use ids curtos ("a", "b", "c"...) nas alternativas e aponte o id correto em "opcaoCorretaId". Para associação, use ids curtos nos itens da esquerda e da direita e liste os pares certos em "paresCorretos". Em "anotacao" informe o número da anotação em que a questão se baseia. Toda questão precisa de explicação.${feedback}`,
        },
      ],
      tools: [
        {
          type: "function",
          function: {
            name: ferramenta,
            description: "Recebe o conjunto de questões geradas.",
            parameters: paraJsonSchema(schemaDaLista),
          },
        },
      ],
      tool_choice: { type: "function", function: { name: ferramenta } },
    });

    const chamada = resposta.choices[0]?.message.tool_calls?.find(
      (item): item is OpenAI.Chat.Completions.ChatCompletionMessageFunctionToolCall => item.type === "function"
    );

    try {
      if (!chamada) throw new Error("a IA não retornou dados estruturados");
      const { questoes } = schemaDaLista.parse(JSON.parse(chamada.function.arguments));

      for (const questao of questoes) {
        const problema = validarConsistencia(questao);
        if (problema) throw new Error(problema);
      }

      return {
        questoes: questoes.map((questao) => ({
          ...converterQuestaoGerada(questao),
          moduleId: usadas[(questao.anotacao ?? 0) - 1]?.moduleId ?? null,
        })),
        anotacoesUsadas: usadas.length,
        truncado,
      };
    } catch (erro) {
      ultimoErro = erro instanceof Error ? erro : new Error(String(erro));
      if (tentativa === MAX_TENTATIVAS) throw ultimoErro;
    }
  }

  throw ultimoErro;
}
