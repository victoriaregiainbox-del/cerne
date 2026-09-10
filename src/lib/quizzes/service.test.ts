import { describe, expect, it } from "vitest";

import { compararResposta } from "./service";

describe("compararResposta", () => {
  describe("múltipla escolha", () => {
    it("acerta quando a alternativa selecionada é a correta", () => {
      expect(compararResposta("MULTIPLA_ESCOLHA", "b", "b")).toBe(true);
    });

    it("erra quando a alternativa selecionada é outra", () => {
      expect(compararResposta("MULTIPLA_ESCOLHA", "b", "a")).toBe(false);
    });

    it("erra quando nada foi selecionado", () => {
      expect(compararResposta("MULTIPLA_ESCOLHA", "b", null)).toBe(false);
      expect(compararResposta("MULTIPLA_ESCOLHA", "b", undefined)).toBe(false);
    });
  });

  describe("verdadeiro ou falso", () => {
    it("acerta quando o valor booleano bate", () => {
      expect(compararResposta("VERDADEIRO_FALSO", true, true)).toBe(true);
      expect(compararResposta("VERDADEIRO_FALSO", false, false)).toBe(true);
    });

    it("erra quando o valor booleano é o oposto", () => {
      expect(compararResposta("VERDADEIRO_FALSO", true, false)).toBe(false);
    });

    it("não confunde string 'true' com o booleano true", () => {
      expect(compararResposta("VERDADEIRO_FALSO", true, "true")).toBe(false);
    });
  });

  describe("resposta curta", () => {
    it("acerta com texto idêntico", () => {
      expect(compararResposta("RESPOSTA_CURTA", "Revolução Francesa", "Revolução Francesa")).toBe(true);
    });

    it("acerta ignorando acento, caixa e espaços nas bordas", () => {
      expect(compararResposta("RESPOSTA_CURTA", "Revolução Francesa", "  revolucao francesa  ")).toBe(true);
    });

    it("acerta ignorando espaços internos duplicados", () => {
      expect(compararResposta("RESPOSTA_CURTA", "Ponto de equilíbrio", "ponto   de    equilibrio")).toBe(true);
    });

    it("erra quando o conteúdo é substancialmente diferente", () => {
      expect(compararResposta("RESPOSTA_CURTA", "Revolução Francesa", "Revolução Industrial")).toBe(false);
    });
  });

  describe("associação", () => {
    it("acerta quando todos os pares batem", () => {
      const gabarito = { esquerda1: "direita1", esquerda2: "direita2" };
      const resposta = { esquerda1: "direita1", esquerda2: "direita2" };
      expect(compararResposta("ASSOCIACAO", gabarito, resposta)).toBe(true);
    });

    it("erra quando um dos pares está trocado", () => {
      const gabarito = { esquerda1: "direita1", esquerda2: "direita2" };
      const resposta = { esquerda1: "direita2", esquerda2: "direita1" };
      expect(compararResposta("ASSOCIACAO", gabarito, resposta)).toBe(false);
    });

    it("erra quando falta um par na resposta", () => {
      const gabarito = { esquerda1: "direita1", esquerda2: "direita2" };
      const resposta = { esquerda1: "direita1" };
      expect(compararResposta("ASSOCIACAO", gabarito, resposta)).toBe(false);
    });

    it("erra quando a resposta não é um objeto", () => {
      const gabarito = { esquerda1: "direita1" };
      expect(compararResposta("ASSOCIACAO", gabarito, "direita1")).toBe(false);
    });
  });
});
