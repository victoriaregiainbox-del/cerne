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

  it("reconhece palavras funcionais curtas do inglês (is, the, and, that...)", async () => {
    expect(await ehPalavraProvavelmenteIngles("is")).toBe(true);
    expect(await ehPalavraProvavelmenteIngles("the")).toBe(true);
    expect(await ehPalavraProvavelmenteIngles("and")).toBe(true);
    expect(await ehPalavraProvavelmenteIngles("that")).toBe(true);
    expect(await ehPalavraProvavelmenteIngles("are")).toBe(true);
  });

  it("não marca palavras funcionais que também são portuguesas de verdade", async () => {
    expect(await ehPalavraProvavelmenteIngles("do")).toBe(false);
    expect(await ehPalavraProvavelmenteIngles("no")).toBe(false);
    expect(await ehPalavraProvavelmenteIngles("na")).toBe(false);
    expect(await ehPalavraProvavelmenteIngles("se")).toBe(false);
    expect(await ehPalavraProvavelmenteIngles("me")).toBe(false);
    expect(await ehPalavraProvavelmenteIngles("as")).toBe(false);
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
