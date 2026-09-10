import { describe, expect, it } from "vitest";

import { validarProfundidadeCurriculo } from "./validator";
import type { CurriculoBlueprint, Modulo, Topico } from "./schema";

function criarTopicos(prefixo: string, quantidade = 5): Topico[] {
  return Array.from({ length: quantidade }, (_, indice) => ({
    titulo: `${prefixo} — tópico ${indice + 1}`,
    descricao: `Descrição detalhada do tópico ${indice + 1} de ${prefixo}, cobrindo um recorte específico do assunto.`,
    cargaHorariaMinutos: 45,
  }));
}

function criarModulo(titulo: string, preRequisitos: string[] = []): Modulo {
  return {
    titulo,
    descricao: `Descrição completa e específica do módulo ${titulo}, explicando o que será coberto e por quê.`,
    nivelCognitivo: "APLICAR",
    dificuldade: "BASICO",
    cargaHorariaEstimadaMinutos: 300,
    objetivosAprendizagem: [
      `Consegue explicar com as próprias palavras os conceitos centrais de ${titulo}.`,
      `Consegue resolver um exercício prático aplicando ${titulo} num cenário novo.`,
      `Consegue identificar erros comuns ao usar ${titulo} e corrigi-los.`,
    ],
    preRequisitos,
    errosComuns: [
      `Confundir os conceitos básicos de ${titulo} com um tópico relacionado.`,
      `Aplicar ${titulo} fora do contexto correto por falta de prática.`,
    ],
    criterioDominio: `A pessoa consegue aplicar ${titulo} de forma independente em um exercício novo, sem consultar material de apoio.`,
    tiposExercicio: ["PRATICA", "QUESTAO"],
    glossario: [
      { termo: `Termo A de ${titulo}`, definicao: "Definição clara e específica do termo técnico A." },
      { termo: `Termo B de ${titulo}`, definicao: "Definição clara e específica do termo técnico B." },
      { termo: `Termo C de ${titulo}`, definicao: "Definição clara e específica do termo técnico C." },
    ],
    topicos: criarTopicos(titulo),
  };
}

function criarBlueprintValido(): CurriculoBlueprint {
  return {
    titulo: "Currículo de teste",
    descricao:
      "Um currículo completo usado apenas nos testes automatizados do validador de profundidade.",
    area: "Teste",
    eixos: Array.from({ length: 4 }, (_, indiceEixo) => ({
      titulo: `Eixo ${indiceEixo + 1}`,
      descricao: `Descrição específica e detalhada do eixo ${indiceEixo + 1}.`,
      nivel: "FUNDAMENTOS" as const,
      ordem: indiceEixo,
      modulos: Array.from({ length: 4 }, (_, indiceModulo) =>
        criarModulo(`Módulo ${indiceEixo + 1}.${indiceModulo + 1}`)
      ),
    })),
    projetosPraticos: [
      "Projeto prático inicial que integra os primeiros módulos.",
      "Projeto prático intermediário com escopo maior.",
      "Projeto prático final que integra a trilha inteira.",
    ],
  };
}

describe("validarProfundidadeCurriculo", () => {
  it("aprova um currículo que cumpre o padrão mínimo de riqueza", () => {
    const relatorio = validarProfundidadeCurriculo(criarBlueprintValido());

    expect(relatorio.valido).toBe(true);
    expect(relatorio.violacoes).toHaveLength(0);
    expect(relatorio.pontuacao).toBe(100);
  });

  it("rejeita um currículo com poucos eixos", () => {
    const blueprint = criarBlueprintValido();
    blueprint.eixos = blueprint.eixos.slice(0, 2);

    const relatorio = validarProfundidadeCurriculo(blueprint);

    expect(relatorio.valido).toBe(false);
    expect(relatorio.violacoes.some((v) => v.includes("eixos"))).toBe(true);
  });

  it("rejeita um eixo com rótulo genérico", () => {
    const blueprint = criarBlueprintValido();
    blueprint.eixos[0].titulo = "Outros";

    const relatorio = validarProfundidadeCurriculo(blueprint);

    expect(relatorio.valido).toBe(false);
    expect(relatorio.violacoes.some((v) => v.includes('Eixo "Outros"'))).toBe(true);
  });

  it("rejeita um módulo com rótulo genérico mesmo tendo os campos obrigatórios", () => {
    const blueprint = criarBlueprintValido();
    blueprint.eixos[0].modulos[0].titulo = "Conceitos básicos";

    const relatorio = validarProfundidadeCurriculo(blueprint);

    expect(relatorio.valido).toBe(false);
    expect(relatorio.violacoes.some((v) => v.includes("Conceitos básicos"))).toBe(true);
  });

  it("rejeita um tópico genérico sem nenhum desdobramento", () => {
    const blueprint = criarBlueprintValido();
    blueprint.eixos[0].modulos[0].topicos[0] = { titulo: "Diversos" };

    const relatorio = validarProfundidadeCurriculo(blueprint);

    expect(relatorio.valido).toBe(false);
    expect(relatorio.violacoes.some((v) => v.includes("Diversos"))).toBe(true);
  });

  it("permite um título que só menciona uma palavra genérica dentro de um contexto específico", () => {
    const blueprint = criarBlueprintValido();
    blueprint.eixos[0].modulos[0].topicos[0].titulo =
      "Visão geral da arquitetura antes dos detalhes";

    const relatorio = validarProfundidadeCurriculo(blueprint);

    expect(relatorio.valido).toBe(true);
  });

  it("rejeita pré-requisito que aponta para um módulo inexistente", () => {
    const blueprint = criarBlueprintValido();
    blueprint.eixos[0].modulos[1].preRequisitos = ["Módulo que não existe"];

    const relatorio = validarProfundidadeCurriculo(blueprint);

    expect(relatorio.valido).toBe(false);
    expect(relatorio.violacoes.some((v) => v.includes("nenhum módulo com esse título"))).toBe(
      true
    );
  });

  it("rejeita um ciclo de pré-requisitos", () => {
    const blueprint = criarBlueprintValido();
    blueprint.eixos[0].modulos[0].preRequisitos = ["Módulo 1.2"];
    blueprint.eixos[0].modulos[1].preRequisitos = ["Módulo 1.1"];

    const relatorio = validarProfundidadeCurriculo(blueprint);

    expect(relatorio.valido).toBe(false);
    expect(relatorio.violacoes.some((v) => v.includes("ciclo"))).toBe(true);
  });

  it("aceita um pré-requisito válido apontando para outro módulo da árvore", () => {
    const blueprint = criarBlueprintValido();
    blueprint.eixos[0].modulos[1].preRequisitos = ["Módulo 1.1"];

    const relatorio = validarProfundidadeCurriculo(blueprint);

    expect(relatorio.valido).toBe(true);
  });

  it("avisa sobre objetivo de aprendizagem raso sem necessariamente invalidar", () => {
    const blueprint = criarBlueprintValido();
    blueprint.eixos[0].modulos[0].objetivosAprendizagem[0] = "Aprender sobre o assunto do módulo";

    const relatorio = validarProfundidadeCurriculo(blueprint);

    expect(relatorio.avisos.some((a) => a.includes("raso"))).toBe(true);
    expect(relatorio.pontuacao).toBeLessThan(100);
  });

  it("rejeita uma entrada que não segue o schema (ex.: faltando campos obrigatórios)", () => {
    const relatorio = validarProfundidadeCurriculo({ titulo: "Incompleto" });

    expect(relatorio.valido).toBe(false);
    expect(relatorio.pontuacao).toBe(0);
    expect(relatorio.violacoes.length).toBeGreaterThan(0);
  });
});
