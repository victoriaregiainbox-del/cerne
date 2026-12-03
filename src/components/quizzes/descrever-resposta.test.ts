import { describe, expect, it } from "vitest";

import { descreverRespostaCorreta } from "./descrever-resposta";

describe("descreverRespostaCorreta", () => {
  it("devolve o texto da alternativa correta na múltipla escolha", () => {
    const opcoes = [
      { id: "a", texto: "Cloroplasto" },
      { id: "b", texto: "Mitocôndria" },
    ];
    expect(descreverRespostaCorreta("MULTIPLA_ESCOLHA", opcoes, "b")).toBe("Mitocôndria");
    expect(descreverRespostaCorreta("MULTIPLA_ESCOLHA", opcoes, "z")).toBe("");
  });

  it("escreve verdadeiro ou falso", () => {
    expect(descreverRespostaCorreta("VERDADEIRO_FALSO", null, true)).toBe("Verdadeiro");
    expect(descreverRespostaCorreta("VERDADEIRO_FALSO", null, false)).toBe("Falso");
  });

  it("devolve o texto esperado da resposta curta", () => {
    expect(descreverRespostaCorreta("RESPOSTA_CURTA", null, "clorofila")).toBe("clorofila");
  });

  it("junta os pares da associação com setas", () => {
    const opcoes = {
      esquerda: [
        { id: "a", texto: "Glicólise" },
        { id: "b", texto: "Krebs" },
      ],
      direita: [
        { id: "x", texto: "Mitocôndria" },
        { id: "y", texto: "Citoplasma" },
      ],
    };
    expect(descreverRespostaCorreta("ASSOCIACAO", opcoes, { a: "y", b: "x" })).toBe(
      "Glicólise → Citoplasma · Krebs → Mitocôndria"
    );
  });
});
