import { describe, expect, it } from "vitest";

import { calcularProgresso, calcularProgressoDosModulos } from "./progress";

describe("calcularProgresso", () => {
  it("sem tópicos, dá 0%", () => {
    expect(calcularProgresso([])).toBe(0);
  });

  it("conta CONCLUIDO e DOMINADO como concluídos", () => {
    expect(
      calcularProgresso([
        { status: "CONCLUIDO" },
        { status: "DOMINADO" },
        { status: "NAO_INICIADO" },
        { status: "ESTUDANDO" },
      ])
    ).toBe(50);
  });

  it("considera subtópicos, achatando a árvore", () => {
    expect(
      calcularProgresso([
        { status: "CONCLUIDO", subtopics: [{ status: "CONCLUIDO" }, { status: "NAO_INICIADO" }] },
      ])
    ).toBe(67);
  });
});

describe("calcularProgressoDosModulos", () => {
  it("sem módulo nenhum, dá 0%", () => {
    expect(calcularProgressoDosModulos([])).toBe(0);
  });

  it("módulo sem tópicos: usa o 'marcar como estudado' manual como uma unidade só", () => {
    expect(calcularProgressoDosModulos([{ topics: [], manualCompletedAt: null }])).toBe(0);
    expect(calcularProgressoDosModulos([{ topics: [], manualCompletedAt: new Date() }])).toBe(100);
  });

  it("módulo com tópicos: ignora o manual e usa o status de cada tópico", () => {
    const modulo = {
      topics: [{ status: "CONCLUIDO" }, { status: "NAO_INICIADO" }],
      manualCompletedAt: null,
    };
    expect(calcularProgressoDosModulos([modulo])).toBe(50);
  });

  it("mistura módulo com tópicos e módulo só com o manual", () => {
    const comTopicos = { topics: [{ status: "CONCLUIDO" }, { status: "CONCLUIDO" }], manualCompletedAt: null };
    const semTopicos = { topics: [], manualCompletedAt: null };
    // 2 tópicos concluídos + 1 unidade manual não concluída = 2/3
    expect(calcularProgressoDosModulos([comTopicos, semTopicos])).toBe(67);
  });
});
