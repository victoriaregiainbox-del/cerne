import Anthropic from "@anthropic-ai/sdk";
import { z } from "zod";

import {
  NIVEL_ESTUDO,
  moduloSchema,
  type CurriculoBlueprint,
  type Eixo,
  type Modulo,
} from "./schema";
import { validarProfundidadeCurriculo, type RelatorioValidacao } from "./validator";

// Modelo padrão para geração de conteúdo. Sonnet equilibra qualidade e
// custo — os currículos de assuntos comuns já vêm prontos da biblioteca
// curada (ver catalog.ts), então esta chamada só roda para o que não está
// nela.
const MODELO_GERACAO = "claude-sonnet-5";
const MAX_TENTATIVAS_POR_BLOCO = 3;

function obterCliente(): Anthropic {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    throw new Error(
      "ANTHROPIC_API_KEY não configurada. Ela só é necessária para gerar currículos de assuntos fora da biblioteca curada."
    );
  }
  return new Anthropic({ apiKey });
}

// Zod v4 já sabe converter um schema em JSON Schema — usamos isso para o
// "tool_choice" da Anthropic em vez de manter uma segunda cópia manual do
// schema (que inevitavelmente ficaria desatualizada).
function paraJsonSchema(schema: z.ZodType): Record<string, unknown> {
  const jsonSchema = z.toJSONSchema(schema, { target: "draft-7" }) as Record<string, unknown>;
  delete jsonSchema.$schema;
  return jsonSchema;
}

const REGRAS_DE_PROFUNDIDADE = `
Você é o motor de conteúdo do Cerne, um portal de estudos brasileiro. Sua
função é estruturar conhecimento com profundidade real — nunca um resumo
superficial.

Regras obrigatórias, sem exceção:
- Terminologia técnica correta e específica da área (não simplifique a ponto
  de ficar vago).
- Nunca use rótulos genéricos como "Outros", "Diversos" ou "Conceitos
  básicos" sem desdobrar o conteúdo real por trás — cada eixo, módulo e
  tópico precisa de identidade própria.
- Objetivos de aprendizagem são capacidades verificáveis ("consegue
  explicar X", "consegue resolver Y"), nunca apenas o nome do assunto
  ("aprender X").
- Pré-requisitos só podem apontar para módulos que você já recebeu como
  disponíveis — nunca invente um título novo ali.
- Responda só com a ferramenta pedida, no idioma português do Brasil.
`.trim();

// ---------------------------------------------------------------------
// Fase 1 — esboço: eixos e módulos com título e resumo, sem a profundidade
// completa ainda. Isso sai rápido e barato, e já dá pra mostrar pra pessoa
// enquanto o resto é gerado por módulo.
// ---------------------------------------------------------------------

const esbocoModuloSchema = z.object({
  titulo: z.string().min(2).max(140),
  descricaoBreve: z.string().min(20).max(300),
});

const esbocoEixoSchema = z.object({
  titulo: z.string().min(2).max(140),
  descricao: z.string().min(20).max(500),
  nivel: z.enum(NIVEL_ESTUDO),
  ordem: z.number().int().min(0),
  modulos: z.array(esbocoModuloSchema).min(4).max(12),
});

const esbocoCurriculoSchema = z.object({
  titulo: z.string().min(2).max(140),
  descricao: z.string().min(30).max(800),
  area: z.string().min(2).max(140),
  eixos: z.array(esbocoEixoSchema).min(4).max(8),
  projetosPraticos: z.array(z.string().min(10).max(300)).min(3).max(20),
});

type EsbocoCurriculo = z.infer<typeof esbocoCurriculoSchema>;

async function gerarEsboco(assuntoLivre: string): Promise<EsbocoCurriculo> {
  const cliente = obterCliente();
  const ferramenta = "estruturar_esboco_curriculo";
  let ultimoErro: unknown;

  for (let tentativa = 1; tentativa <= MAX_TENTATIVAS_POR_BLOCO; tentativa++) {
    const feedback =
      ultimoErro instanceof Error
        ? `\n\nA tentativa anterior falhou nesta validação: ${ultimoErro.message}. Corrija isso mantendo a mesma ideia geral.`
        : "";

    const resposta = await cliente.messages.create({
      model: MODELO_GERACAO,
      max_tokens: 4000,
      system: REGRAS_DE_PROFUNDIDADE,
      messages: [
        {
          role: "user",
          content: `Monte o ESBOÇO de um currículo completo e profundo sobre: "${assuntoLivre}".

Preciso de 4 a 8 eixos (grandes áreas do assunto), cada um com 4 a 12
módulos. Para cada módulo, só o título e uma descrição breve (a
profundidade completa de cada módulo vem depois, em outra etapa). Marque
o nível de cada eixo (fundamentos, intermediário, avançado ou
especialização) e sugira de 3 a 20 projetos práticos crescentes que
integrem módulos ao longo da trilha.${feedback}`,
        },
      ],
      tools: [
        {
          name: ferramenta,
          description: "Recebe o esboço estruturado do currículo.",
          input_schema: paraJsonSchema(esbocoCurriculoSchema) as Anthropic.Tool["input_schema"],
        },
      ],
      tool_choice: { type: "tool", name: ferramenta },
    });

    const bloco = resposta.content.find(
      (item): item is Anthropic.ToolUseBlock => item.type === "tool_use"
    );

    try {
      if (!bloco) throw new Error("a IA não retornou dados estruturados");
      return esbocoCurriculoSchema.parse(bloco.input);
    } catch (erro) {
      ultimoErro = erro instanceof Error ? erro : new Error(String(erro));
      if (tentativa === MAX_TENTATIVAS_POR_BLOCO) throw ultimoErro;
    }
  }

  throw ultimoErro;
}

// ---------------------------------------------------------------------
// Fase 2 — um módulo por vez, com profundidade completa (tópicos,
// objetivos, glossário, pré-requisitos...). Gerar bloco a bloco em vez da
// árvore inteira de uma vez mantém cada chamada pequena e confiável, e
// evita pagar por uma árvore gigante quando só uma parte falhar a
// validação.
// ---------------------------------------------------------------------

interface ContextoModulo {
  assuntoLivre: string;
  eixoTitulo: string;
  eixoDescricao: string;
  moduloTitulo: string;
  moduloDescricaoBreve: string;
  titulosDisponiveisComoPreRequisito: string[];
}

async function gerarModuloCompleto(contexto: ContextoModulo): Promise<Modulo> {
  const cliente = obterCliente();
  const ferramenta = "estruturar_modulo_completo";
  let ultimoErro: unknown;

  const listaPreRequisitos =
    contexto.titulosDisponiveisComoPreRequisito.length > 0
      ? contexto.titulosDisponiveisComoPreRequisito.map((t) => `- ${t}`).join("\n")
      : "(nenhum — este é um dos primeiros módulos da trilha, não deve ter pré-requisito)";

  for (let tentativa = 1; tentativa <= MAX_TENTATIVAS_POR_BLOCO; tentativa++) {
    const feedback =
      ultimoErro instanceof Error
        ? `\n\nA tentativa anterior falhou nesta validação: ${ultimoErro.message}. Corrija isso mantendo a mesma ideia geral.`
        : "";

    const resposta = await cliente.messages.create({
      model: MODELO_GERACAO,
      max_tokens: 4000,
      system: REGRAS_DE_PROFUNDIDADE,
      messages: [
        {
          role: "user",
          content: `Currículo: "${contexto.assuntoLivre}".
Eixo atual: "${contexto.eixoTitulo}" — ${contexto.eixoDescricao}
Módulo a estruturar por completo: "${contexto.moduloTitulo}" — ${contexto.moduloDescricaoBreve}

Módulos que já existem antes deste na trilha (únicos títulos válidos para
"preRequisitos", copie o título exatamente como está aqui):
${listaPreRequisitos}

Gere a estrutura completa deste módulo: nível cognitivo, dificuldade,
carga horária estimada, de 3 a 10 objetivos de aprendizagem (capacidades
verificáveis), de 2 a 10 erros comuns, critério de domínio, tipos de
exercício recomendados, um glossário com pelo menos 3 termos técnicos, e
de 5 a 20 tópicos (com subtópicos quando fizer sentido).${feedback}`,
        },
      ],
      tools: [
        {
          name: ferramenta,
          description: "Recebe a estrutura completa de um módulo.",
          input_schema: paraJsonSchema(moduloSchema) as Anthropic.Tool["input_schema"],
        },
      ],
      tool_choice: { type: "tool", name: ferramenta },
    });

    const bloco = resposta.content.find(
      (item): item is Anthropic.ToolUseBlock => item.type === "tool_use"
    );

    try {
      if (!bloco) throw new Error("a IA não retornou dados estruturados");
      return moduloSchema.parse(bloco.input);
    } catch (erro) {
      ultimoErro = erro instanceof Error ? erro : new Error(String(erro));
      if (tentativa === MAX_TENTATIVAS_POR_BLOCO) throw ultimoErro;
    }
  }

  throw ultimoErro;
}

export interface ProgressoGeracao {
  etapa: "esboco" | "modulo";
  eixoAtual?: string;
  moduloAtual?: string;
  modulosConcluidos: number;
  modulosTotais: number;
}

// Ponto de entrada único: gera o esboço, depois cada módulo em sequência
// (para poder oferecer só os módulos anteriores como pré-requisito válido),
// monta a árvore completa e roda o validador de profundidade nela.
export async function gerarCurriculoComIA(
  assuntoLivre: string,
  aoProgredir?: (progresso: ProgressoGeracao) => void
): Promise<RelatorioValidacao> {
  const esboco = await gerarEsboco(assuntoLivre);
  const modulosTotais = esboco.eixos.reduce((total, eixo) => total + eixo.modulos.length, 0);

  aoProgredir?.({ etapa: "esboco", modulosConcluidos: 0, modulosTotais });

  const titulosJaDisponiveis: string[] = [];
  const eixosCompletos: Eixo[] = [];
  let modulosConcluidos = 0;

  for (const eixoEsboco of esboco.eixos) {
    const modulosCompletos: Modulo[] = [];

    for (const moduloEsboco of eixoEsboco.modulos) {
      const modulo = await gerarModuloCompleto({
        assuntoLivre,
        eixoTitulo: eixoEsboco.titulo,
        eixoDescricao: eixoEsboco.descricao,
        moduloTitulo: moduloEsboco.titulo,
        moduloDescricaoBreve: moduloEsboco.descricaoBreve,
        titulosDisponiveisComoPreRequisito: [...titulosJaDisponiveis],
      });

      modulosCompletos.push(modulo);
      titulosJaDisponiveis.push(modulo.titulo);
      modulosConcluidos += 1;

      aoProgredir?.({
        etapa: "modulo",
        eixoAtual: eixoEsboco.titulo,
        moduloAtual: modulo.titulo,
        modulosConcluidos,
        modulosTotais,
      });
    }

    eixosCompletos.push({ ...eixoEsboco, modulos: modulosCompletos });
  }

  const blueprintMontado: CurriculoBlueprint = {
    titulo: esboco.titulo,
    descricao: esboco.descricao,
    area: esboco.area,
    eixos: eixosCompletos,
    projetosPraticos: esboco.projetosPraticos,
  };

  return validarProfundidadeCurriculo(blueprintMontado);
}
