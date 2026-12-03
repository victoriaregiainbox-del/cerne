import { beforeEach, describe, expect, it, vi } from "vitest";

const mockCreate = vi.fn();

vi.mock("openai", () => {
  class APIError extends Error {
    status?: number;
  }
  const OpenAI = vi.fn().mockImplementation(function OpenAIMock() {
    return { chat: { completions: { create: mockCreate } } };
  });
  return { default: Object.assign(OpenAI, { APIError }) };
});

// Importado depois do mock para garantir que o módulo mockado seja usado.
const {
  gerarQuestoesDasAnotacoes,
  montarTextoDasAnotacoes,
  traduzirErroGeracao,
  ErroGeracaoQuestoes,
  MAX_CARACTERES_POR_ANOTACAO,
  MAX_CARACTERES_TOTAL,
} = await import("./generate-from-notes");

function respostaComQuestoes(questoes: unknown[]) {
  return {
    choices: [
      {
        message: {
          tool_calls: [{ type: "function", function: { name: "gerar_questoes", arguments: JSON.stringify({ questoes }) } }],
        },
      },
    ],
  };
}

const questaoValida = {
  tipo: "MULTIPLA_ESCOLHA",
  enunciado: "Onde ocorre a fotossíntese nas plantas?",
  dificuldade: "BASICO",
  explicacao: "Segundo a anotação, a fotossíntese ocorre no cloroplasto.",
  opcoes: [
    { id: "a", texto: "Cloroplasto" },
    { id: "b", texto: "Mitocôndria" },
  ],
  opcaoCorretaId: "a",
  anotacao: 2,
};

beforeEach(() => {
  mockCreate.mockReset();
  process.env.OPENAI_API_KEY = "chave-de-teste";
});

describe("montarTextoDasAnotacoes", () => {
  it("numera as anotações e ignora as sem texto", () => {
    const { texto, usadas, truncado } = montarTextoDasAnotacoes([
      { titulo: "Primeira", texto: "Conteúdo um", moduleId: null },
      { titulo: "Vazia", texto: "   ", moduleId: null },
      { titulo: "Segunda", texto: "Conteúdo dois", moduleId: "m1" },
    ]);

    expect(usadas.map((a) => a.titulo)).toEqual(["Primeira", "Segunda"]);
    expect(texto).toContain("### Anotação 1: Primeira\nConteúdo um");
    expect(texto).toContain("### Anotação 2: Segunda\nConteúdo dois");
    expect(truncado).toBe(false);
  });

  it("corta anotações longas demais e avisa que truncou", () => {
    const { texto, truncado } = montarTextoDasAnotacoes([
      { titulo: "Enorme", texto: "x".repeat(MAX_CARACTERES_POR_ANOTACAO + 500), moduleId: null },
    ]);

    expect(truncado).toBe(true);
    expect(texto.length).toBeLessThan(MAX_CARACTERES_POR_ANOTACAO + 100);
  });

  it("para de incluir anotações quando o total passa do limite", () => {
    const anotacoes = Array.from({ length: 10 }, (_, i) => ({
      titulo: `Nota ${i + 1}`,
      texto: "y".repeat(MAX_CARACTERES_POR_ANOTACAO),
      moduleId: null,
    }));

    const { usadas, truncado } = montarTextoDasAnotacoes(anotacoes);

    expect(truncado).toBe(true);
    expect(usadas.length).toBe(Math.floor(MAX_CARACTERES_TOTAL / MAX_CARACTERES_POR_ANOTACAO));
  });
});

describe("gerarQuestoesDasAnotacoes", () => {
  const anotacoes = [
    { titulo: "Introdução", texto: "Texto da introdução", moduleId: "mod-1" },
    { titulo: "Fotossíntese", texto: "A fotossíntese ocorre no cloroplasto.", moduleId: "mod-2" },
  ];

  it("converte a resposta da IA e liga cada questão ao módulo da anotação de origem", async () => {
    mockCreate.mockResolvedValueOnce(respostaComQuestoes([questaoValida]));

    const resultado = await gerarQuestoesDasAnotacoes({
      trilhaTitulo: "Biologia",
      escopo: "todas as anotações da trilha",
      anotacoes,
      quantidade: 5,
    });

    expect(resultado.anotacoesUsadas).toBe(2);
    expect(resultado.questoes).toHaveLength(1);
    expect(resultado.questoes[0]).toMatchObject({
      type: "MULTIPLA_ESCOLHA",
      correctAnswer: "a",
      moduleId: "mod-2",
    });
  });

  it("deixa a questão sem módulo quando a IA indica uma anotação inexistente", async () => {
    mockCreate.mockResolvedValueOnce(respostaComQuestoes([{ ...questaoValida, anotacao: 99 }]));

    const resultado = await gerarQuestoesDasAnotacoes({
      trilhaTitulo: "Biologia",
      escopo: "todas as anotações da trilha",
      anotacoes,
      quantidade: 5,
    });

    expect(resultado.questoes[0].moduleId).toBeNull();
  });

  it("tenta de novo quando a primeira resposta tem gabarito inconsistente", async () => {
    mockCreate
      .mockResolvedValueOnce(respostaComQuestoes([{ ...questaoValida, opcaoCorretaId: "z" }]))
      .mockResolvedValueOnce(respostaComQuestoes([questaoValida]));

    const resultado = await gerarQuestoesDasAnotacoes({
      trilhaTitulo: "Biologia",
      escopo: "módulo",
      anotacoes,
      quantidade: 5,
    });

    expect(mockCreate).toHaveBeenCalledTimes(2);
    expect(resultado.questoes).toHaveLength(1);
  });

  it("recusa mais questões do que o pedido", async () => {
    mockCreate.mockResolvedValue(respostaComQuestoes(Array.from({ length: 6 }, () => questaoValida)));

    await expect(
      gerarQuestoesDasAnotacoes({ trilhaTitulo: "Biologia", escopo: "módulo", anotacoes, quantidade: 5 })
    ).rejects.toThrow();
  });

  it("não chama a IA quando nenhuma anotação tem texto", async () => {
    await expect(
      gerarQuestoesDasAnotacoes({
        trilhaTitulo: "Biologia",
        escopo: "módulo",
        anotacoes: [{ titulo: "Vazia", texto: "", moduleId: null }],
        quantidade: 5,
      })
    ).rejects.toThrow(ErroGeracaoQuestoes);
    expect(mockCreate).not.toHaveBeenCalled();
  });
});

describe("traduzirErroGeracao", () => {
  it("mostra a mensagem dos erros pensados para a pessoa e esconde o resto", () => {
    expect(traduzirErroGeracao(new ErroGeracaoQuestoes("Sem anotações."))).toBe("Sem anotações.");
    expect(traduzirErroGeracao(new Error("socket hang up"))).toMatch(/Tente de novo/);
    expect(traduzirErroGeracao(new Error("OPENAI_API_KEY não configurada."))).toMatch(/falta a chave/);
  });
});
