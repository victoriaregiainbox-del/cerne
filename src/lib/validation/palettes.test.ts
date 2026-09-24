import { describe, expect, it } from "vitest";

import { corDaPaletaSchema, criarPaletaSchema, renomearPaletaSchema } from "./palettes";

describe("criarPaletaSchema", () => {
  it("aceita um nome simples e apara os espaços das pontas", () => {
    const resultado = criarPaletaSchema.parse({ nome: "  Cores da prova  " });
    expect(resultado.nome).toBe("Cores da prova");
  });

  it("aceita uma cor inicial opcional no formato #rrggbb", () => {
    expect(criarPaletaSchema.safeParse({ nome: "Azuis", hex: "#38bdf8" }).success).toBe(true);
    expect(criarPaletaSchema.safeParse({ nome: "Azuis" }).success).toBe(true);
  });

  it("rejeita nome vazio, só de espaços ou acima de 40 letras", () => {
    expect(criarPaletaSchema.safeParse({ nome: "" }).success).toBe(false);
    expect(criarPaletaSchema.safeParse({ nome: "    " }).success).toBe(false);
    expect(criarPaletaSchema.safeParse({ nome: "a".repeat(41) }).success).toBe(false);
  });

  it("rejeita cor inicial fora do formato #rrggbb", () => {
    expect(criarPaletaSchema.safeParse({ nome: "X", hex: "38bdf8" }).success).toBe(false);
    expect(criarPaletaSchema.safeParse({ nome: "X", hex: "#38bdf" }).success).toBe(false);
    expect(criarPaletaSchema.safeParse({ nome: "X", hex: "#38BDF8" }).success).toBe(false);
  });
});

describe("renomearPaletaSchema", () => {
  it("exige um nome não vazio", () => {
    expect(renomearPaletaSchema.safeParse({ nome: "Nova" }).success).toBe(true);
    expect(renomearPaletaSchema.safeParse({ nome: " " }).success).toBe(false);
  });
});

describe("corDaPaletaSchema", () => {
  it("aceita só #rrggbb minúsculo (a interface normaliza antes de enviar)", () => {
    expect(corDaPaletaSchema.safeParse({ hex: "#7b4ae2" }).success).toBe(true);
    expect(corDaPaletaSchema.safeParse({ hex: "red" }).success).toBe(false);
    expect(corDaPaletaSchema.safeParse({ hex: "#12345g" }).success).toBe(false);
  });
});
