import { describe, expect, it } from "vitest";

import { validarProfundidadeCurriculo } from "../validator";
import { blueprint } from "./concurso-banco-do-brasil";

describe("seed: concurso de Analista do Banco do Brasil", () => {
  it("passa no validador de profundidade sem violações", () => {
    const relatorio = validarProfundidadeCurriculo(blueprint);

    if (!relatorio.valido) {
      console.error(relatorio.violacoes);
    }

    expect(relatorio.violacoes).toEqual([]);
    expect(relatorio.valido).toBe(true);
    expect(relatorio.pontuacao).toBeGreaterThanOrEqual(90);
  });
});
