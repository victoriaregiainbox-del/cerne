import { describe, expect, it } from "vitest";

import { tamanhoRealDoBase64 } from "./assistant";

describe("tamanhoRealDoBase64", () => {
  it("calcula o tamanho real em bytes de uma string base64 simples", () => {
    const base64 = Buffer.from("conteudo de teste").toString("base64");
    expect(tamanhoRealDoBase64(base64)).toBe(Buffer.byteLength("conteudo de teste"));
  });

  it("ignora o prefixo data URL quando presente", () => {
    const bytesOriginais = Buffer.from("outro conteudo aqui");
    const base64 = `data:image/png;base64,${bytesOriginais.toString("base64")}`;
    expect(tamanhoRealDoBase64(base64)).toBe(bytesOriginais.length);
  });

  it("desconta o preenchimento (padding) corretamente", () => {
    const bytesOriginais = Buffer.from("a"); // 1 byte -> base64 termina com "=="
    const base64 = bytesOriginais.toString("base64");
    expect(base64.endsWith("==")).toBe(true);
    expect(tamanhoRealDoBase64(base64)).toBe(1);
  });
});
