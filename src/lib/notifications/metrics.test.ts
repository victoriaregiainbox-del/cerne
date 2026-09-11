import { describe, expect, it } from "vitest";

import { calcularRiscoDeMeta } from "./metrics";

const BASE = {
  startDate: new Date("2026-09-01T00:00:00.000Z"),
  endDate: new Date("2026-09-30T00:00:00.000Z"),
  targetValue: 100,
};

describe("calcularRiscoDeMeta", () => {
  it("não está em risco quando o ritmo acompanha o tempo decorrido", () => {
    const hoje = new Date("2026-09-15T00:00:00.000Z"); // ~48% do período
    const risco = calcularRiscoDeMeta({ ...BASE, achievedValue: 45 }, hoje);
    expect(risco.emRisco).toBe(false);
  });

  it("está em risco quando muito atrás do ritmo esperado", () => {
    const hoje = new Date("2026-09-24T00:00:00.000Z"); // ~77% do período
    const risco = calcularRiscoDeMeta({ ...BASE, achievedValue: 10 }, hoje);
    expect(risco.emRisco).toBe(true);
    expect(risco.percentualAlcancado).toBe(10);
  });

  it("não está em risco depois que a meta já foi batida, mesmo perto do fim", () => {
    const hoje = new Date("2026-09-29T00:00:00.000Z");
    const risco = calcularRiscoDeMeta({ ...BASE, achievedValue: 100 }, hoje);
    expect(risco.emRisco).toBe(false);
  });

  it("não avisa depois que o período já terminou (a meta já era)", () => {
    const hoje = new Date("2026-10-05T00:00:00.000Z");
    const risco = calcularRiscoDeMeta({ ...BASE, achievedValue: 10 }, hoje);
    expect(risco.emRisco).toBe(false);
  });

  it("tolera uma pequena diferença de ritmo sem soar alarme", () => {
    const hoje = new Date("2026-09-15T00:00:00.000Z");
    const risco = calcularRiscoDeMeta({ ...BASE, achievedValue: 40 }, hoje);
    expect(risco.emRisco).toBe(false);
  });
});
