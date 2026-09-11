import { describe, expect, it } from "vitest";

import {
  calcularStreak,
  calcularTaxaRetencao,
  calcularPrevisaoConclusao,
  compararSemanas,
} from "./metrics";

describe("calcularStreak", () => {
  it("conta dias consecutivos terminando hoje", () => {
    const { atual, recorde } = calcularStreak(
      ["2026-09-08", "2026-09-09", "2026-09-10"],
      new Date("2026-09-10T12:00:00.000Z")
    );
    expect(atual).toBe(3);
    expect(recorde).toBe(3);
  });

  it("ainda conta o streak atual se o último dia foi ontem", () => {
    const { atual } = calcularStreak(["2026-09-08", "2026-09-09"], new Date("2026-09-10T12:00:00.000Z"));
    expect(atual).toBe(2);
  });

  it("zera o streak atual se não estudou nos últimos 2 dias, mas mantém o recorde", () => {
    const { atual, recorde } = calcularStreak(
      ["2026-09-01", "2026-09-02", "2026-09-03", "2026-09-06"],
      new Date("2026-09-10T12:00:00.000Z")
    );
    expect(atual).toBe(0);
    expect(recorde).toBe(3);
  });

  it("sem nenhum dia de atividade, tudo é zero", () => {
    expect(calcularStreak([])).toEqual({ atual: 0, recorde: 0 });
  });

  it("ignora duplicatas na mesma data", () => {
    const { atual } = calcularStreak(
      ["2026-09-10", "2026-09-10", "2026-09-09"],
      new Date("2026-09-10T12:00:00.000Z")
    );
    expect(atual).toBe(2);
  });
});

describe("calcularTaxaRetencao", () => {
  it("calcula a proporção de revisões sem lapso", () => {
    expect(
      calcularTaxaRetencao([
        { reps: 10, lapses: 1 },
        { reps: 5, lapses: 0 },
      ])
    ).toBe(93);
  });

  it("ignora cartões que nunca foram revisados", () => {
    expect(calcularTaxaRetencao([{ reps: 0, lapses: 0 }])).toBeNull();
  });

  it("retorna null sem nenhum histórico", () => {
    expect(calcularTaxaRetencao([])).toBeNull();
  });
});

describe("calcularPrevisaoConclusao", () => {
  it("projeta uma data quando há ritmo recente", () => {
    const previsao = calcularPrevisaoConclusao(40, 10, 6, 30, new Date("2026-09-10T00:00:00.000Z"));
    expect(previsao.topicosRestantes).toBe(30);
    expect(previsao.ritmoPorSemana).toBeCloseTo(1.4, 5);
    expect(previsao.semanasRestantes).toBeCloseTo(30 / 1.4, 5);
    expect(previsao.dataPrevista).not.toBeNull();
  });

  it("sem ritmo recente, não arrisca uma data", () => {
    const previsao = calcularPrevisaoConclusao(40, 10, 0, 30);
    expect(previsao.semanasRestantes).toBeNull();
    expect(previsao.dataPrevista).toBeNull();
  });

  it("trilha já concluída não precisa de previsão", () => {
    const previsao = calcularPrevisaoConclusao(10, 10, 2, 30);
    expect(previsao.topicosRestantes).toBe(0);
    expect(previsao.dataPrevista).toBeNull();
  });
});

describe("compararSemanas", () => {
  it("calcula a variação percentual entre duas semanas", () => {
    expect(compararSemanas(3600, 1800)).toEqual({
      segundosAtual: 3600,
      segundosAnterior: 1800,
      variacaoPercentual: 100,
    });
  });

  it("trata semana anterior zerada sem dividir por zero", () => {
    expect(compararSemanas(1200, 0).variacaoPercentual).toBe(100);
    expect(compararSemanas(0, 0).variacaoPercentual).toBeNull();
  });
});
