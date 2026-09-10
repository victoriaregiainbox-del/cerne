import { describe, expect, it } from "vitest";

import { traduzirErroGoogle } from "./sync";

describe("traduzirErroGoogle", () => {
  it("identifica permissão expirada/revogada", () => {
    expect(traduzirErroGoogle(new Error("invalid_grant"))).toMatch(/expirou ou foi revogada/);
    expect(traduzirErroGoogle({ code: 401 })).toMatch(/expirou ou foi revogada/);
  });

  it("identifica permissão insuficiente", () => {
    expect(traduzirErroGoogle({ code: 403 })).toMatch(/permissão insuficiente/);
  });

  it("identifica limite de requisições", () => {
    expect(traduzirErroGoogle({ code: 429 })).toMatch(/limitou temporariamente/);
  });

  it("identifica falha de rede", () => {
    expect(traduzirErroGoogle(new Error("fetch failed"))).toMatch(/conectar ao Google agora/);
  });

  it("usa uma mensagem genérica em português para qualquer outro erro", () => {
    const mensagem = traduzirErroGoogle(new Error("algo totalmente inesperado"));
    expect(mensagem).toMatch(/Não foi possível sincronizar/);
    expect(mensagem).not.toContain("algo totalmente inesperado");
  });
});
