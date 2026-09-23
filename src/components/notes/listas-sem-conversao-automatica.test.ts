import { describe, expect, it } from "vitest";

import { ListaDeMarcadores, ListaNumerada } from "./listas-sem-conversao-automatica";

describe("listas sem conversão automática", () => {
  it("a lista de marcadores não registra nenhuma regra de digitação ('+ ', '- ', '* ')", () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    expect(ListaDeMarcadores.config.addInputRules!.call({} as any)).toEqual([]);
  });

  it("a lista numerada não registra nenhuma regra de digitação ('1. ')", () => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    expect(ListaNumerada.config.addInputRules!.call({} as any)).toEqual([]);
  });

  it("mantém os atalhos de teclado das listas (Ctrl+Shift+8 / Ctrl+Shift+7)", () => {
    expect(ListaDeMarcadores.config.addKeyboardShortcuts).toBeTypeOf("function");
    expect(ListaNumerada.config.addKeyboardShortcuts).toBeTypeOf("function");
  });
});
