import { beforeEach, describe, expect, it, vi } from "vitest";

const mockCreate = vi.fn();

vi.mock("@anthropic-ai/sdk", () => ({
  default: vi.fn().mockImplementation(function AnthropicMock() {
    return { messages: { create: mockCreate } };
  }),
}));

// Importado depois do mock para garantir que o módulo mockado seja usado.
const { gerarCurriculoComIA } = await import("./generate-with-ai");

function respostaComFerramenta(input: unknown) {
  return { content: [{ type: "tool_use", input }] };
}

function esbocoMinimoValido() {
  return {
    titulo: "Currículo de teste",
    descricao: "Descrição longa o bastante para passar na validação do schema de esboço.",
    area: "Teste",
    eixos: Array.from({ length: 4 }, (_, indiceEixo) => ({
      titulo: `Eixo ${indiceEixo + 1}`,
      descricao: `Descrição específica e detalhada do eixo ${indiceEixo + 1}.`,
      nivel: "FUNDAMENTOS" as const,
      ordem: indiceEixo,
      modulos: Array.from({ length: 4 }, (_, indiceModulo) => ({
        titulo: `Módulo ${indiceEixo + 1}.${indiceModulo + 1}`,
        descricaoBreve: `Resumo breve e específico do módulo ${indiceEixo + 1}.${indiceModulo + 1}.`,
      })),
    })),
    projetosPraticos: [
      "Projeto prático inicial.",
      "Projeto prático intermediário.",
      "Projeto prático final.",
    ],
  };
}

function moduloCompletoValido(titulo: string) {
  return {
    titulo,
    descricao: `Descrição completa e específica do módulo ${titulo}, cobrindo o que será ensinado.`,
    nivelCognitivo: "APLICAR",
    dificuldade: "BASICO",
    cargaHorariaEstimadaMinutos: 180,
    objetivosAprendizagem: [
      `Consegue explicar os conceitos centrais de ${titulo} com as próprias palavras.`,
      `Consegue aplicar ${titulo} num exercício prático novo.`,
      `Consegue identificar um erro comum ao usar ${titulo}.`,
    ],
    preRequisitos: [],
    errosComuns: [
      `Confundir ${titulo} com um conceito relacionado.`,
      `Aplicar ${titulo} fora do contexto adequado.`,
    ],
    criterioDominio: `A pessoa aplica ${titulo} de forma independente, sem consultar material de apoio.`,
    tiposExercicio: ["PRATICA", "QUESTAO"],
    glossario: [
      { termo: `Termo A de ${titulo}`, definicao: "Definição clara e específica do termo técnico A." },
      { termo: `Termo B de ${titulo}`, definicao: "Definição clara e específica do termo técnico B." },
      { termo: `Termo C de ${titulo}`, definicao: "Definição clara e específica do termo técnico C." },
    ],
    topicos: Array.from({ length: 5 }, (_, indice) => ({
      titulo: `${titulo} — tópico ${indice + 1}`,
      descricao: `Descrição detalhada do tópico ${indice + 1} de ${titulo}.`,
    })),
  };
}

beforeEach(() => {
  mockCreate.mockReset();
  process.env.ANTHROPIC_API_KEY = "chave-de-teste";
});

describe("gerarCurriculoComIA", () => {
  it("recusa gerar sem a chave da API configurada", async () => {
    delete process.env.ANTHROPIC_API_KEY;

    await expect(gerarCurriculoComIA("qualquer assunto")).rejects.toThrow(
      /ANTHROPIC_API_KEY/
    );
    expect(mockCreate).not.toHaveBeenCalled();
  });

  it("tenta de novo o esboço quando a primeira resposta é inválida, e segue em frente", async () => {
    const esboco = esbocoMinimoValido();
    const tituloDosModulos = esboco.eixos.flatMap((eixo) => eixo.modulos.map((m) => m.titulo));

    mockCreate
      .mockResolvedValueOnce(respostaComFerramenta({ titulo: "Esboço incompleto" }))
      .mockResolvedValueOnce(respostaComFerramenta(esboco));

    for (const titulo of tituloDosModulos) {
      mockCreate.mockResolvedValueOnce(respostaComFerramenta(moduloCompletoValido(titulo)));
    }

    const relatorio = await gerarCurriculoComIA("assunto de teste");

    expect(relatorio.valido).toBe(true);
    expect(relatorio.blueprint?.eixos).toHaveLength(4);
    // 2 chamadas para o esboço (1 falha + 1 sucesso) + 16 módulos.
    expect(mockCreate).toHaveBeenCalledTimes(2 + tituloDosModulos.length);
  });

  it("monta a árvore completa e reporta progresso a cada módulo gerado", async () => {
    const esboco = esbocoMinimoValido();
    const tituloDosModulos = esboco.eixos.flatMap((eixo) => eixo.modulos.map((m) => m.titulo));

    mockCreate.mockResolvedValueOnce(respostaComFerramenta(esboco));
    for (const titulo of tituloDosModulos) {
      mockCreate.mockResolvedValueOnce(respostaComFerramenta(moduloCompletoValido(titulo)));
    }

    const progresso: number[] = [];
    const relatorio = await gerarCurriculoComIA("assunto de teste", (p) => {
      if (p.etapa === "modulo") progresso.push(p.modulosConcluidos);
    });

    expect(relatorio.valido).toBe(true);
    expect(progresso).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14, 15, 16]);
  });

  it("desiste após esgotar as tentativas de um módulo e propaga o erro", async () => {
    const esboco = esbocoMinimoValido();

    mockCreate.mockResolvedValueOnce(respostaComFerramenta(esboco));
    // As três tentativas do primeiro módulo falham.
    mockCreate.mockResolvedValue(respostaComFerramenta({ titulo: "Módulo incompleto" }));

    await expect(gerarCurriculoComIA("assunto de teste")).rejects.toThrow();
  });
});
