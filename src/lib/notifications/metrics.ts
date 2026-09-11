// Cálculo puro de risco de meta — sem acesso a banco, para poder testar a
// regra isoladamente. Quem busca a meta (com achievedValue já recalculado,
// ver planning/service.ts's listarMetas) e chama isto é notifications/triggers.ts.

export interface RiscoMeta {
  emRisco: boolean;
  percentualEsperado: number;
  percentualAlcancado: number;
}

interface DadosMeta {
  startDate: Date;
  endDate: Date;
  targetValue: number;
  achievedValue: number;
}

// "Em risco" = o ritmo até agora, mantido até o fim do período, não bateria
// a meta — comparando quanto do tempo já passou com quanto do alvo já foi
// alcançado. Uma margem de tolerância evita avisar por uma diferença
// pequena logo no início do período, quando qualquer folga natural do dia a
// dia ainda pareceria "atraso".
const MARGEM_TOLERANCIA_PONTOS = 20;

export function calcularRiscoDeMeta(meta: DadosMeta, hoje: Date = new Date()): RiscoMeta {
  const duracaoTotal = meta.endDate.getTime() - meta.startDate.getTime();
  if (duracaoTotal <= 0 || meta.targetValue <= 0) {
    return { emRisco: false, percentualEsperado: 0, percentualAlcancado: 0 };
  }

  const decorrido = Math.min(Math.max(hoje.getTime() - meta.startDate.getTime(), 0), duracaoTotal);
  const percentualEsperado = Math.round((decorrido / duracaoTotal) * 100);
  const percentualAlcancado = Math.round((meta.achievedValue / meta.targetValue) * 100);

  const jaTerminou = hoje.getTime() >= meta.endDate.getTime();
  const jaBateuAMeta = percentualAlcancado >= 100;
  const emRisco = !jaTerminou && !jaBateuAMeta && percentualAlcancado + MARGEM_TOLERANCIA_PONTOS < percentualEsperado;

  return { emRisco, percentualEsperado, percentualAlcancado };
}
