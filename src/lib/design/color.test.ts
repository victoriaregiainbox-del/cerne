import { describe, expect, it } from "vitest";

import { hexParaHsv, hexParaRgb, hexParaRgba, hexValido, hsvParaHex, normalizarHex, rgbParaHex, rgbParaHsv } from "./color";

describe("hexValido", () => {
  it("aceita hex de 6 dígitos com ou sem #", () => {
    expect(hexValido("#FF7A00")).toBe(true);
    expect(hexValido("FF7A00")).toBe(true);
  });

  it("aceita hex curto de 3 dígitos", () => {
    expect(hexValido("#f80")).toBe(true);
  });

  it("rejeita valores inválidos", () => {
    expect(hexValido("laranja")).toBe(false);
    expect(hexValido("#12345")).toBe(false);
    expect(hexValido("#gggggg")).toBe(false);
  });
});

describe("normalizarHex", () => {
  it("expande hex curto e adiciona #", () => {
    expect(normalizarHex("f80")).toBe("#ff8800");
  });

  it("mantém hex longo em minúsculas", () => {
    expect(normalizarHex("FF7A00")).toBe("#ff7a00");
  });
});

describe("hexParaRgb", () => {
  it("converte corretamente uma cor conhecida", () => {
    expect(hexParaRgb("#ff7a00")).toEqual({ r: 255, g: 122, b: 0 });
  });

  it("devolve null para hex inválido", () => {
    expect(hexParaRgb("não é cor")).toBeNull();
  });
});

describe("rgbParaHex e ida-e-volta com HSV", () => {
  it("faz o caminho de volta ao mesmo hex (dentro de arredondamento)", () => {
    const original = "#c2410c";
    const hsv = hexParaHsv(original)!;
    expect(hsvParaHex(hsv)).toBe(original);
  });

  it("preto e branco nos extremos de HSV", () => {
    expect(rgbParaHex({ r: 0, g: 0, b: 0 })).toBe("#000000");
    expect(rgbParaHex({ r: 255, g: 255, b: 255 })).toBe("#ffffff");
  });

  it("hue de vermelho puro é 0", () => {
    expect(rgbParaHsv({ r: 255, g: 0, b: 0 }).h).toBe(0);
  });

  it("hue de verde puro é 120", () => {
    expect(rgbParaHsv({ r: 0, g: 255, b: 0 }).h).toBeCloseTo(120);
  });
});

describe("hexParaRgba", () => {
  it("aplica a transparência pedida sobre o hex", () => {
    expect(hexParaRgba("#ff7a00", 0.35)).toBe("rgba(255, 122, 0, 0.35)");
  });

  it("cai num amarelo padrão se o hex for inválido", () => {
    expect(hexParaRgba("xyz", 0.35)).toBe("rgba(250, 204, 21, 0.35)");
  });
});
