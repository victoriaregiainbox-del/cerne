import { describe, expect, it, beforeAll } from "vitest";

import { cifrarToken, decifrarToken } from "./crypto";

beforeAll(() => {
  process.env.GOOGLE_TOKEN_ENCRYPTION_KEY = Buffer.alloc(32, 7).toString("base64");
});

describe("cifrarToken / decifrarToken", () => {
  it("decifra exatamente o que foi cifrado", () => {
    const original = "ya29.exemplo-de-token-de-acesso-do-google";
    const cifrado = cifrarToken(original);

    expect(cifrado).not.toBe(original);
    expect(decifrarToken(cifrado)).toBe(original);
  });

  it("gera um resultado diferente a cada chamada (IV aleatório)", () => {
    const original = "mesmo-token";
    expect(cifrarToken(original)).not.toBe(cifrarToken(original));
  });

  it("recusa decifrar um valor adulterado", () => {
    const cifrado = cifrarToken("token-secreto");
    const adulterado = cifrado.slice(0, -4) + "abcd";

    expect(() => decifrarToken(adulterado)).toThrow();
  });
});
