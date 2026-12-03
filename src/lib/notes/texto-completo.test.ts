import { describe, expect, it } from "vitest";

import { extrairTextoDaAnotacao } from "./texto-completo";

describe("extrairTextoDaAnotacao", () => {
  it("devolve uma linha por parágrafo e título, juntando negrito e texto corrido", () => {
    const doc = {
      type: "doc",
      content: [
        { type: "heading", content: [{ type: "text", text: "Fotossíntese" }] },
        {
          type: "paragraph",
          content: [
            { type: "text", text: "A planta usa " },
            { type: "text", text: "luz", marks: [{ type: "bold" }] },
            { type: "text", text: " para produzir glicose." },
          ],
        },
        { type: "paragraph", content: [{ type: "text", text: "Ocorre no cloroplasto." }] },
      ],
    };

    expect(extrairTextoDaAnotacao(doc)).toBe(
      "Fotossíntese\nA planta usa luz para produzir glicose.\nOcorre no cloroplasto."
    );
  });

  it("lê itens de lista e blocos de código", () => {
    const doc = {
      type: "doc",
      content: [
        {
          type: "bulletList",
          content: [
            { type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "Primeiro" }] }] },
            { type: "listItem", content: [{ type: "paragraph", content: [{ type: "text", text: "Segundo" }] }] },
          ],
        },
        { type: "codeMirrorBlock", attrs: { code: "print('oi')" } },
      ],
    };

    expect(extrairTextoDaAnotacao(doc)).toBe("Primeiro\nSegundo\nprint('oi')");
  });

  it("inclui as alternativas e o gabarito de uma pergunta de múltipla escolha", () => {
    const doc = {
      type: "doc",
      content: [
        {
          type: "questaoMultiplaEscolha",
          attrs: { titulo: "Pergunta 1", opcoes: ["Tupla", "Lista", "Conjunto"], correta: 1 },
          content: [{ type: "paragraph", content: [{ type: "text", text: "Qual estrutura é mutável?" }] }],
        },
      ],
    };

    expect(extrairTextoDaAnotacao(doc)).toBe(
      "Pergunta 1\nQual estrutura é mutável?\na) Tupla\nb) Lista\nc) Conjunto\nGabarito: b)"
    );
  });

  it("não inventa gabarito quando a pergunta ainda não tem alternativa marcada", () => {
    const doc = {
      type: "doc",
      content: [
        {
          type: "questaoMultiplaEscolha",
          attrs: { titulo: "Pergunta 2", opcoes: ["Sim", "Não"], correta: null },
          content: [{ type: "paragraph", content: [{ type: "text", text: "Funciona?" }] }],
        },
      ],
    };

    expect(extrairTextoDaAnotacao(doc)).not.toMatch(/Gabarito/);
  });

  it("devolve texto vazio para conteúdo vazio ou inválido", () => {
    expect(extrairTextoDaAnotacao(null)).toBe("");
    expect(extrairTextoDaAnotacao({ type: "doc", content: [{ type: "paragraph" }] })).toBe("");
    expect(extrairTextoDaAnotacao("texto solto")).toBe("");
  });
});
