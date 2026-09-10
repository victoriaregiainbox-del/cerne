import { describe, expect, it } from "vitest";

import { encontrarCurriculoCurado, type EntradaCatalogo } from "./match";

const catalogoDeTeste: EntradaCatalogo[] = [
  {
    slug: "programacao-python",
    titulo: "Programação com Python",
    aliases: ["programação", "python", "python para iniciante", "lógica de programação"],
  },
  {
    slug: "ingles",
    titulo: "Inglês",
    aliases: ["inglês", "aprender inglês", "inglês do zero"],
  },
];

describe("encontrarCurriculoCurado", () => {
  it("encontra o currículo certo por um alias exato", () => {
    const resultado = encontrarCurriculoCurado("python", catalogoDeTeste);
    expect(resultado?.slug).toBe("programacao-python");
  });

  it("encontra por uma variação com preposição", () => {
    const resultado = encontrarCurriculoCurado("python para iniciantes", catalogoDeTeste);
    expect(resultado?.slug).toBe("programacao-python");
  });

  it("é insensível a acento e maiúsculas", () => {
    const resultado = encontrarCurriculoCurado("INGLES", catalogoDeTeste);
    expect(resultado?.slug).toBe("ingles");
  });

  it("não encontra nada para um assunto sem relação", () => {
    const resultado = encontrarCurriculoCurado("fotografia de retrato", catalogoDeTeste);
    expect(resultado).toBeNull();
  });

  it("não confunde dois currículos diferentes do catálogo", () => {
    const resultado = encontrarCurriculoCurado("quero aprender inglês", catalogoDeTeste);
    expect(resultado?.slug).toBe("ingles");
  });
});
