import { describe, expect, it, beforeAll } from "vitest";

import { gerarUrlDeAutorizacao, obterRedirectUri, ESCOPO_CALENDAR, ESCOPO_DRIVE } from "./oauth";

beforeAll(() => {
  process.env.GOOGLE_CLIENT_ID = "id-de-teste.apps.googleusercontent.com";
  process.env.GOOGLE_CLIENT_SECRET = "segredo-de-teste";
  process.env.AUTH_URL = "https://cerne-de-teste.exemplo";
});

describe("obterRedirectUri", () => {
  it("monta a URL de callback a partir de AUTH_URL", () => {
    expect(obterRedirectUri()).toBe("https://cerne-de-teste.exemplo/api/integracoes/google/callback");
  });
});

describe("gerarUrlDeAutorizacao", () => {
  it("inclui os escopos pedidos e o state na URL gerada", () => {
    const url = gerarUrlDeAutorizacao("estado-anti-csrf", [ESCOPO_CALENDAR]);
    const params = new URL(url).searchParams;

    expect(params.get("state")).toBe("estado-anti-csrf");
    expect(params.get("scope")).toContain(ESCOPO_CALENDAR);
    expect(params.get("access_type")).toBe("offline");
    expect(params.get("prompt")).toBe("consent");
  });

  it("inclui o escopo do Drive só quando pedido", () => {
    const semDrive = new URL(gerarUrlDeAutorizacao("s1", [ESCOPO_CALENDAR])).searchParams.get("scope");
    const comDrive = new URL(
      gerarUrlDeAutorizacao("s2", [ESCOPO_CALENDAR, ESCOPO_DRIVE])
    ).searchParams.get("scope");

    expect(semDrive).not.toContain(ESCOPO_DRIVE);
    expect(comDrive).toContain(ESCOPO_DRIVE);
  });
});
