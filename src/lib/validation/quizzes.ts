import { z } from "zod";

import { DIFICULDADE } from "@/lib/curriculum/schema";

export const TIPO_QUESTAO = [
  "MULTIPLA_ESCOLHA",
  "VERDADEIRO_FALSO",
  "RESPOSTA_CURTA",
  "ASSOCIACAO",
] as const;

export const opcaoQuestaoSchema = z.object({
  id: z.string().trim().min(1).max(20),
  texto: z.string().trim().min(1).max(300),
});

// Deliberadamente não usa z.record(): a sondagem interna de tipo do Zod v4
// (baseada em Object.prototype.toString/Symbol.toStringTag) esbarra num erro
// real do runtime de Server Actions do Next ("Cannot access toStringTag on
// the server... temporary client reference") quando o valor chega pela
// fronteira RSC de uma Server Action — mesmo bug encontrado e documentado em
// validation/notes.ts na Fase 8. Uma checagem simples de "é objeto, não é
// array, não é nulo, e todo valor é string" evita a sondagem problemática.
const mapaDeParesSchema = z.custom<Record<string, string>>(
  (valor) =>
    typeof valor === "object" &&
    valor !== null &&
    !Array.isArray(valor) &&
    Object.values(valor).every((v) => typeof v === "string"),
  { message: "Associação inválida." }
);

// Validação para criação/edição MANUAL de questão. Os campos usados
// dependem do tipo escolhido — o "superRefine" abaixo garante que só o
// necessário para aquele tipo esteja presente, mesmo que o formulário
// mande campos "orfãos" de outro tipo (o serviço também ignora esses
// campos ao montar o registro).
export const criarQuestaoSchema = z
  .object({
    moduleId: z.string().trim().optional(),
    tipo: z.enum(TIPO_QUESTAO),
    enunciado: z.string().trim().min(5).max(1500),
    dificuldade: z.enum(DIFICULDADE).optional(),
    explicacao: z.string().trim().max(1500).optional(),

    // Múltipla escolha
    opcoes: z.array(opcaoQuestaoSchema).max(8).optional(),
    opcaoCorretaId: z.string().trim().optional(),

    // Verdadeiro ou falso
    respostaVerdadeiroFalso: z.boolean().optional(),

    // Resposta curta
    respostaTexto: z.string().trim().max(300).optional(),

    // Associação: pares da esquerda e da direita, e o mapa correto
    // ligando o id de um item da esquerda ao id do item certo da direita.
    paresEsquerda: z.array(opcaoQuestaoSchema).max(8).optional(),
    paresDireita: z.array(opcaoQuestaoSchema).max(8).optional(),
    paresCorretos: mapaDeParesSchema.optional(),
  })
  .superRefine((dados, ctx) => {
    if (dados.tipo === "MULTIPLA_ESCOLHA") {
      if (!dados.opcoes || dados.opcoes.length < 2) {
        ctx.addIssue({ code: "custom", message: "Adicione ao menos 2 alternativas.", path: ["opcoes"] });
      }
      if (!dados.opcaoCorretaId) {
        ctx.addIssue({ code: "custom", message: "Marque a alternativa correta.", path: ["opcaoCorretaId"] });
      } else if (dados.opcoes && !dados.opcoes.some((opcao) => opcao.id === dados.opcaoCorretaId)) {
        ctx.addIssue({
          code: "custom",
          message: "A alternativa correta precisa estar na lista de alternativas.",
          path: ["opcaoCorretaId"],
        });
      }
    }

    if (dados.tipo === "VERDADEIRO_FALSO" && dados.respostaVerdadeiroFalso === undefined) {
      ctx.addIssue({ code: "custom", message: "Escolha verdadeiro ou falso.", path: ["respostaVerdadeiroFalso"] });
    }

    if (dados.tipo === "RESPOSTA_CURTA" && !dados.respostaTexto?.trim()) {
      ctx.addIssue({ code: "custom", message: "Informe a resposta esperada.", path: ["respostaTexto"] });
    }

    if (dados.tipo === "ASSOCIACAO") {
      if (!dados.paresEsquerda || dados.paresEsquerda.length < 2) {
        ctx.addIssue({ code: "custom", message: "Adicione ao menos 2 itens à esquerda.", path: ["paresEsquerda"] });
      }
      if (!dados.paresDireita || dados.paresDireita.length < 2) {
        ctx.addIssue({ code: "custom", message: "Adicione ao menos 2 itens à direita.", path: ["paresDireita"] });
      }
      if (!dados.paresCorretos || Object.keys(dados.paresCorretos).length === 0) {
        ctx.addIssue({
          code: "custom",
          message: "Associe cada item da esquerda a um item da direita.",
          path: ["paresCorretos"],
        });
      }
    }
  });

export type DadosCriarQuestao = z.infer<typeof criarQuestaoSchema>;

export const filtrosQuestoesSchema = z.object({
  moduleId: z.string().trim().optional(),
  dificuldade: z.enum(DIFICULDADE).optional(),
});

export const configSimuladoSchema = z.object({
  titulo: z.string().trim().min(2).max(140),
  quantidade: z.number().int().min(1).max(100),
  tempoMinutos: z.number().int().min(1).max(600).optional(),
  moduloIds: z.array(z.string().trim()).optional(),
  dificuldade: z.enum(DIFICULDADE).optional(),
});

export type DadosConfigSimulado = z.infer<typeof configSimuladoSchema>;

// A resposta em si tem formato diferente por tipo de questão (string,
// boolean ou objeto de pares) — por isso fica como "unknown" aqui, e a
// checagem de fato acontece na camada de serviço, comparando contra o
// gabarito da questão certa.
export const registrarRespostaSchema = z.object({
  questionId: z.string().trim().min(1),
  resposta: z.unknown(),
});

export const gerarQuestoesIaSchema = z.object({
  moduleId: z.string().trim().min(1),
});

// Envio da prova inteira: os ids das questões exibidas e as respostas dadas
// (o formato de cada resposta varia por tipo, então fica como "unknown" e é
// conferido na correção, contra o gabarito de cada questão).
export const corrigirProvaSchema = z.object({
  questionIds: z.array(z.string().trim().min(1)).min(1).max(200),
  respostas: z.record(z.string(), z.unknown()),
});

// Geração a partir das anotações: sem moduleId = todas as anotações da trilha.
export const gerarQuestoesDasAnotacoesSchema = z.object({
  moduleId: z.string().trim().min(1).optional(),
  quantidade: z.union([z.literal(5), z.literal(10), z.literal(15)]),
});
