import { describe, expect, it } from "vitest";

import { traduzirPalavraSchema, traduzirTextoSchema } from "./translation";

describe("traduzirPalavraSchema", () => {
  it("aceita uma palavra válida", () => {
    const resultado = traduzirPalavraSchema.safeParse({ texto: "hello", idiomaOrigem: "en", idiomaDestino: "pt" });
    expect(resultado.success).toBe(true);
  });

  it("rejeita texto vazio", () => {
    expect(traduzirPalavraSchema.safeParse({ texto: "", idiomaOrigem: "en", idiomaDestino: "pt" }).success).toBe(false);
  });

  it("rejeita idioma inválido", () => {
    expect(
      traduzirPalavraSchema.safeParse({ texto: "hello", idiomaOrigem: "es", idiomaDestino: "pt" }).success
    ).toBe(false);
  });

  it("rejeita texto acima do limite de uma palavra/expressão curta", () => {
    expect(
      traduzirPalavraSchema.safeParse({ texto: "a".repeat(81), idiomaOrigem: "en", idiomaDestino: "pt" }).success
    ).toBe(false);
  });
});

describe("traduzirTextoSchema", () => {
  it("aceita um parágrafo longo dentro do limite", () => {
    const resultado = traduzirTextoSchema.safeParse({
      texto: "a".repeat(3000),
      idiomaOrigem: "en",
      idiomaDestino: "pt",
    });
    expect(resultado.success).toBe(true);
  });

  it("rejeita texto acima do limite máximo", () => {
    expect(
      traduzirTextoSchema.safeParse({ texto: "a".repeat(4001), idiomaOrigem: "en", idiomaDestino: "pt" }).success
    ).toBe(false);
  });
});
