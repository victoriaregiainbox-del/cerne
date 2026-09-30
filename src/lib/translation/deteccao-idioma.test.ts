import { describe, expect, it } from "vitest";

import { identificarIdiomaDaPalavra, detectarIdiomaDoTrecho } from "./deteccao-idioma";

describe("identificarIdiomaDaPalavra", () => {
  it("reconhece uma palavra comum em inglês", async () => {
    expect(await identificarIdiomaDaPalavra("hello")).toBe("en");
    expect(await identificarIdiomaDaPalavra("beautiful")).toBe("en");
  });

  it("reconhece uma palavra comum em português", async () => {
    expect(await identificarIdiomaDaPalavra("também")).toBe("pt");
    expect(await identificarIdiomaDaPalavra("porque")).toBe("pt");
  });

  it("não identifica palavras que existem nos dois idiomas", async () => {
    expect(await identificarIdiomaDaPalavra("total")).toBe(null);
    expect(await identificarIdiomaDaPalavra("hotel")).toBe(null);
  });

  it("ignora textos muito curtos", async () => {
    expect(await identificarIdiomaDaPalavra("a")).toBe(null);
  });

  it("reconhece palavras funcionais curtas do inglês (is, the, and, that...)", async () => {
    expect(await identificarIdiomaDaPalavra("is")).toBe("en");
    expect(await identificarIdiomaDaPalavra("the")).toBe("en");
    expect(await identificarIdiomaDaPalavra("and")).toBe("en");
    expect(await identificarIdiomaDaPalavra("that")).toBe("en");
    expect(await identificarIdiomaDaPalavra("are")).toBe("en");
  });

  it("reconhece palavras funcionais curtas do português (que, para, com, são...)", async () => {
    expect(await identificarIdiomaDaPalavra("que")).toBe("pt");
    expect(await identificarIdiomaDaPalavra("para")).toBe("pt");
    expect(await identificarIdiomaDaPalavra("com")).toBe("pt");
    expect(await identificarIdiomaDaPalavra("são")).toBe("pt");
  });

  it("reconhece 'se' como português (não é uma palavra inglesa real)", async () => {
    expect(await identificarIdiomaDaPalavra("se")).toBe("pt");
  });

  it("não marca palavras genuinamente ambíguas nos dois idiomas", async () => {
    expect(await identificarIdiomaDaPalavra("do")).toBe(null);
    expect(await identificarIdiomaDaPalavra("no")).toBe(null);
    expect(await identificarIdiomaDaPalavra("na")).toBe(null);
    expect(await identificarIdiomaDaPalavra("me")).toBe(null);
    expect(await identificarIdiomaDaPalavra("as")).toBe(null);
  });

  // Regressão do bug real: o dicionário de português original só tinha
  // radicais/infinitivos (sem as conjugações) e faltavam até substantivos
  // comuns — "computador" e "avião" não estavam lá. Corrigido trocando a
  // fonte por uma lista bem maior derivada de um corpus real (ver comentário
  // no topo do arquivo para os detalhes da mescla com a lista antiga).
  it("reconhece verbos conjugados e substantivos comuns em português (bug real corrigido)", async () => {
    expect(await identificarIdiomaDaPalavra("trabalhando")).toBe("pt");
    expect(await identificarIdiomaDaPalavra("comprou")).toBe("pt");
    expect(await identificarIdiomaDaPalavra("fazendo")).toBe("pt");
    expect(await identificarIdiomaDaPalavra("computador")).toBe("pt");
    expect(await identificarIdiomaDaPalavra("avião")).toBe("pt");
  });

  // A lista maior de português vem de um corpus real, que por sua vez
  // "aprendeu" um bocado de palavras em inglês comuns (contaminação) — sem
  // cuidado, isso faria palavras básicas do inglês pararem de ser
  // reconhecidas. A mescla usada (lista antiga, mais limpa, + só as palavras
  // novas que NÃO colidem com o dicionário de inglês) evita essa regressão.
  it("continua reconhecendo palavras comuns do inglês, mesmo com o dicionário de português maior", async () => {
    expect(await identificarIdiomaDaPalavra("hello")).toBe("en");
    expect(await identificarIdiomaDaPalavra("food")).toBe("en");
    expect(await identificarIdiomaDaPalavra("book")).toBe("en");
    expect(await identificarIdiomaDaPalavra("happy")).toBe("en");
  });
});

describe("detectarIdiomaDoTrecho", () => {
  it("reconhece uma frase em inglês", async () => {
    expect(await detectarIdiomaDoTrecho("The quick brown fox jumps over the lazy dog")).toBe("en");
  });

  it("reconhece uma frase em português", async () => {
    expect(await detectarIdiomaDoTrecho("O estudo de hoje foi bastante produtivo")).toBe("pt");
  });

  it("não identifica um texto sem nenhuma palavra reconhecível", async () => {
    expect(await detectarIdiomaDoTrecho("Qzxvbnm Wkjhgfds Ptrewq 98765")).toBe(null);
  });
});
