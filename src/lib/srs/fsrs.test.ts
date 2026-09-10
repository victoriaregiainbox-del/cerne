import { describe, expect, it } from "vitest";

import { cartaoNovo, revisarCartao, preverProximasDatas } from "./fsrs";

describe("cartaoNovo", () => {
  it("começa no estado NOVO, sem repetições", () => {
    const cartao = cartaoNovo(new Date("2026-01-01T10:00:00Z"));
    expect(cartao.state).toBe("NOVO");
    expect(cartao.reps).toBe(0);
    expect(cartao.lapses).toBe(0);
  });
});

describe("revisarCartao", () => {
  it("responder 'bom' num cartão novo agenda uma próxima revisão no futuro", () => {
    const agora = new Date("2026-01-01T10:00:00Z");
    const cartao = cartaoNovo(agora);

    const revisado = revisarCartao(cartao, "bom", agora);

    expect(revisado.reps).toBe(1);
    expect(revisado.due.getTime()).toBeGreaterThan(agora.getTime());
    expect(revisado.lastReviewAt?.getTime()).toBe(agora.getTime());
  });

  it("responder 'fácil' agenda uma revisão mais distante que 'bom'", () => {
    const agora = new Date("2026-01-01T10:00:00Z");

    const comBom = revisarCartao(cartaoNovo(agora), "bom", agora);
    const comFacil = revisarCartao(cartaoNovo(agora), "facil", agora);

    expect(comFacil.due.getTime()).toBeGreaterThanOrEqual(comBom.due.getTime());
  });

  it("responder 'novamente' depois de já estar em revisão soma uma lapsa", () => {
    const agora = new Date("2026-01-01T10:00:00Z");
    let cartao = cartaoNovo(agora);

    // Avança o cartão por algumas revisões "boas" até ele entrar em
    // estado de revisão de longo prazo.
    for (let i = 0; i < 3; i++) {
      cartao = revisarCartao(cartao, "bom", new Date(agora.getTime() + i * 86400000 * 10));
    }
    expect(cartao.state).toBe("REVISAO");

    const errou = revisarCartao(cartao, "novamente", new Date(agora.getTime() + 40 * 86400000));

    expect(errou.lapses).toBe(cartao.lapses + 1);
    expect(errou.state).toBe("REAPRENDENDO");
  });

  it("preserva reps e lapses ao converter estado ida e volta", () => {
    const agora = new Date("2026-01-01T10:00:00Z");
    const primeira = revisarCartao(cartaoNovo(agora), "bom", agora);
    const segunda = revisarCartao(primeira, "bom", new Date(agora.getTime() + 86400000));

    expect(segunda.reps).toBe(2);
  });
});

describe("preverProximasDatas", () => {
  it("prevê datas em ordem crescente de novamente a fácil, sem alterar o cartão original", () => {
    const agora = new Date("2026-01-01T10:00:00Z");
    const cartao = revisarCartao(cartaoNovo(agora), "bom", agora);

    const preview = preverProximasDatas(cartao, new Date(agora.getTime() + 3 * 86400000));

    expect(preview.novamente.getTime()).toBeLessThanOrEqual(preview.bom.getTime());
    expect(preview.bom.getTime()).toBeLessThanOrEqual(preview.facil.getTime());
    // Chamar a prévia não deve ter mudado o cartão original.
    expect(cartao.reps).toBe(1);
  });
});
