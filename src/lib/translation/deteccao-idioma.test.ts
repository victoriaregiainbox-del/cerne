import { describe, expect, it } from "vitest";

import { ehPalavraProvavelmenteIngles, trechoParecerIngles } from "./deteccao-idioma";

describe("ehPalavraProvavelmenteIngles", () => {
  it("reconhece uma palavra comum em inglês", async () => {
    expect(await ehPalavraProvavelmenteIngles("hello")).toBe(true);
    expect(await ehPalavraProvavelmenteIngles("beautiful")).toBe(true);
  });

  it("não marca uma palavra comum em português", async () => {
    expect(await ehPalavraProvavelmenteIngles("também")).toBe(false);
    expect(await ehPalavraProvavelmenteIngles("porque")).toBe(false);
  });

  it("não marca palavras que existem nos dois idiomas", async () => {
    expect(await ehPalavraProvavelmenteIngles("total")).toBe(false);
    expect(await ehPalavraProvavelmenteIngles("hotel")).toBe(false);
  });

  it("ignora textos muito curtos", async () => {
    expect(await ehPalavraProvavelmenteIngles("a")).toBe(false);
  });
});

describe("trechoParecerIngles", () => {
  it("reconhece uma frase em inglês", async () => {
    expect(await trechoParecerIngles("The quick brown fox jumps over the lazy dog")).toBe(true);
  });

  it("não marca uma frase em português", async () => {
    expect(await trechoParecerIngles("O estudo de hoje foi bastante produtivo")).toBe(false);
  });

  it("não marca um texto sem nenhuma palavra reconhecível", async () => {
    expect(await trechoParecerIngles("Xy Zqw 12345")).toBe(false);
  });
});
