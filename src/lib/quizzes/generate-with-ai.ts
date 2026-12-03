import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";
import type { Prisma, Dificuldade, TipoQuestao } from "@prisma/client";

import { DIFICULDADE } from "@/lib/curriculum/schema";

// Mesmo modelo usado no gerador de currículo (ver curriculum/generate-with-ai.ts).
const MODELO_GERACAO = "claude-sonnet-5";
const MAX_TENTATIVAS = 3;
const MINIMO_QUESTOES = 5;
const MAXIMO_QUESTOES = 10;

function obterCliente(): Anthropic {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error(
      "ANTHROPIC_API_KEY não configurada. Ela só é necessária para gerar questões automaticamente a partir do conteúdo do módulo."
    );
  }
  return new Anthropic({ apiKey });
}

export function paraJsonSchema(schema: z.ZodType): Record<string, unknown> {
  const jsonSchema = z.toJSONSchema(schema, { target: "draft-7" }) as Record<string, unknown>;
  delete jsonSchema.$schema;
  return jsonSchema;
}

const opcaoGeradaSchema = z.object({
  id: z.string().min(1).max(10),
  texto: z.string().min(1).max(300),
});

const TIPO_QUESTAO_GERADA = ["MULTIPLA_ESCOLHA", "VERDADEIRO_FALSO", "RESPOSTA_CURTA", "ASSOCIACAO"] as const;

export const questaoGeradaSchema = z.object({
  tipo: z.enum(TIPO_QUESTAO_GERADA),
  enunciado: z.string().min(10).max(800),
  dificuldade: z.enum(DIFICULDADE),
  explicacao: z.string().min(10).max(800),
  // Múltipla escolha
  opcoes: z.array(opcaoGeradaSchema).max(6).optional(),
  opcaoCorretaId: z.string().max(10).optional(),
  // Verdadeiro ou falso
  respostaVerdadeiroFalso: z.boolean().optional(),
  // Resposta curta
  respostaTexto: z.string().max(300).optional(),
  // Associação
  paresEsquerda: z.array(opcaoGeradaSchema).max(6).optional(),
  paresDireita: z.array(opcaoGeradaSchema).max(6).optional(),
  paresCorretos: z.array(z.object({ idEsquerda: z.string(), idDireita: z.string() })).max(6).optional(),
});

const listaQuestoesGeradasSchema = z.object({
  questoes: z.array(questaoGeradaSchema).min(MINIMO_QUESTOES).max(MAXIMO_QUESTOES),
});

export type QuestaoGerada = z.infer<typeof questaoGeradaSchema>;

export interface QuestaoPronta {
  type: TipoQuestao;
  statement: string;
  options: Prisma.InputJsonValue | null;
  correctAnswer: Prisma.InputJsonValue;
  explanation: string;
  difficulty: Dificuldade;
}

// Confere a consistência interna de cada questão gerada (ex.: se a
// alternativa marcada como correta realmente está na lista de
// alternativas) antes de aceitar a resposta da IA. Devolve uma mensagem
// de erro descrevendo o problema, ou null se está tudo certo.
export function validarConsistencia(questao: QuestaoGerada): string | null {
  switch (questao.tipo) {
    case "MULTIPLA_ESCOLHA": {
      if (!questao.opcoes || questao.opcoes.length < 2) {
        return `a questão "${questao.enunciado}" precisa de ao menos 2 alternativas`;
      }
      if (!questao.opcaoCorretaId || !questao.opcoes.some((opcao) => opcao.id === questao.opcaoCorretaId)) {
        return `a questão "${questao.enunciado}" não indicou uma alternativa correta válida`;
      }
      return null;
    }
    case "VERDADEIRO_FALSO":
      if (questao.respostaVerdadeiroFalso === undefined) {
        return `a questão "${questao.enunciado}" não indicou se é verdadeira ou falsa`;
      }
      return null;
    case "RESPOSTA_CURTA":
      if (!questao.respostaTexto?.trim()) {
        return `a questão "${questao.enunciado}" não indicou a resposta esperada`;
      }
      return null;
    case "ASSOCIACAO": {
      if (!questao.paresEsquerda || questao.paresEsquerda.length < 2) {
        return `a questão "${questao.enunciado}" precisa de ao menos 2 itens à esquerda`;
      }
      if (!questao.paresDireita || questao.paresDireita.length < 2) {
        return `a questão "${questao.enunciado}" precisa de ao menos 2 itens à direita`;
      }
      if (!questao.paresCorretos || questao.paresCorretos.length === 0) {
        return `a questão "${questao.enunciado}" não indicou os pares corretos`;
      }
      const idsEsquerda = new Set(questao.paresEsquerda.map((item) => item.id));
      const idsDireita = new Set(questao.paresDireita.map((item) => item.id));
      const parIncoerente = questao.paresCorretos.some(
        (par) => !idsEsquerda.has(par.idEsquerda) || !idsDireita.has(par.idDireita)
      );
      if (parIncoerente) {
        return `a questão "${questao.enunciado}" tem pares corretos que não batem com os itens listados`;
      }
      return null;
    }
  }
}

export function converterQuestaoGerada(questao: QuestaoGerada): QuestaoPronta {
  switch (questao.tipo) {
    case "MULTIPLA_ESCOLHA":
      return {
        type: "MULTIPLA_ESCOLHA",
        statement: questao.enunciado,
        options: questao.opcoes as unknown as Prisma.InputJsonValue,
        correctAnswer: questao.opcaoCorretaId as string,
        explanation: questao.explicacao,
        difficulty: questao.dificuldade,
      };
    case "VERDADEIRO_FALSO":
      return {
        type: "VERDADEIRO_FALSO",
        statement: questao.enunciado,
        options: null,
        correctAnswer: questao.respostaVerdadeiroFalso as boolean,
        explanation: questao.explicacao,
        difficulty: questao.dificuldade,
      };
    case "RESPOSTA_CURTA":
      return {
        type: "RESPOSTA_CURTA",
        statement: questao.enunciado,
        options: null,
        correctAnswer: questao.respostaTexto as string,
        explanation: questao.explicacao,
        difficulty: questao.dificuldade,
      };
    case "ASSOCIACAO": {
      const paresCorretos = Object.fromEntries(
        (questao.paresCorretos ?? []).map((par) => [par.idEsquerda, par.idDireita])
      );
      return {
        type: "ASSOCIACAO",
        statement: questao.enunciado,
        options: { esquerda: questao.paresEsquerda, direita: questao.paresDireita } as unknown as Prisma.InputJsonValue,
        correctAnswer: paresCorretos as unknown as Prisma.InputJsonValue,
        explanation: questao.explicacao,
        difficulty: questao.dificuldade,
      };
    }
  }
}

export interface ContextoModuloParaQuestoes {
  trilhaTitulo: string;
  moduloTitulo: string;
  moduloDescricao?: string | null;
  objetivos: string[];
  topicos: string[];
}

const REGRAS = `
Você é o gerador de questões do Cerne, um portal de estudos brasileiro.
Gere questões de avaliação com conteúdo técnico real e específico —
nunca genérico ou vago. Cada questão precisa ter uma explicação
(gabarito comentado) que ensine algo, não só confirme a resposta.
Varie os 4 tipos de questão disponíveis (múltipla escolha, verdadeiro ou
falso, resposta curta, associação) ao longo do conjunto gerado, cobrindo
os diferentes tópicos e objetivos do módulo. Responda só com a
ferramenta pedida, no idioma português do Brasil.
`.trim();

export async function gerarQuestoesComIA(contexto: ContextoModuloParaQuestoes): Promise<QuestaoPronta[]> {
  const cliente = obterCliente();
  const ferramenta = "gerar_questoes";
  let ultimoErro: unknown;

  const listaTopicos =
    contexto.topicos.length > 0 ? contexto.topicos.map((t) => `- ${t}`).join("\n") : "(nenhum tópico cadastrado)";
  const listaObjetivos =
    contexto.objetivos.length > 0
      ? contexto.objetivos.map((o) => `- ${o}`).join("\n")
      : "(nenhum objetivo de aprendizagem cadastrado)";

  for (let tentativa = 1; tentativa <= MAX_TENTATIVAS; tentativa++) {
    const feedback =
      ultimoErro instanceof Error
        ? `\n\nA tentativa anterior falhou nesta validação: ${ultimoErro.message}. Corrija isso mantendo a mesma ideia geral.`
        : "";

    const resposta = await cliente.messages.create({
      model: MODELO_GERACAO,
      max_tokens: 6000,
      system: REGRAS,
      messages: [
        {
          role: "user",
          content: `Trilha: "${contexto.trilhaTitulo}".
Módulo: "${contexto.moduloTitulo}"${contexto.moduloDescricao ? ` — ${contexto.moduloDescricao}` : ""}

Objetivos de aprendizagem do módulo:
${listaObjetivos}

Tópicos do módulo:
${listaTopicos}

Gere de ${MINIMO_QUESTOES} a ${MAXIMO_QUESTOES} questões de avaliação cobrindo esses
tópicos e objetivos, variando os 4 tipos disponíveis. Para múltipla
escolha, use ids curtos (ex.: "a", "b", "c") nas alternativas e aponte o
id correto em "opcaoCorretaId". Para associação, use ids curtos nos
itens da esquerda e da direita, e liste os pares certos em
"paresCorretos". Toda questão precisa de uma explicação de gabarito.${feedback}`,
        },
      ],
      tools: [
        {
          name: ferramenta,
          description: "Recebe o conjunto de questões geradas.",
          input_schema: paraJsonSchema(listaQuestoesGeradasSchema) as Anthropic.Tool["input_schema"],
        },
      ],
      tool_choice: { type: "tool", name: ferramenta },
    });

    const bloco = resposta.content.find((item): item is Anthropic.ToolUseBlock => item.type === "tool_use");

    try {
      if (!bloco) throw new Error("a IA não retornou dados estruturados");
      const { questoes } = listaQuestoesGeradasSchema.parse(bloco.input);

      for (const questao of questoes) {
        const problema = validarConsistencia(questao);
        if (problema) throw new Error(problema);
      }

      return questoes.map(converterQuestaoGerada);
    } catch (erro) {
      ultimoErro = erro instanceof Error ? erro : new Error(String(erro));
      if (tentativa === MAX_TENTATIVAS) throw ultimoErro;
    }
  }

  throw ultimoErro;
}
