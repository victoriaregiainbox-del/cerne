// Cálculos puros de métricas de crescimento — sem acesso a banco, para poder
// testar as regras (streak, retenção, previsão) isoladamente da consulta que
// busca os dados. Quem lê do Prisma e monta os argumentos é growth/service.ts.

export function chaveDoDia(data: Date): string {
  return data.toISOString().slice(0, 10);
}

function diaAnterior(chave: string): string {
  const data = new Date(`${chave}T00:00:00.000Z`);
  data.setUTCDate(data.getUTCDate() - 1);
  return chaveDoDia(data);
}

export interface Streak {
  atual: number;
  recorde: number;
}

// `diasComAtividade` são chaves "YYYY-MM-DD" (sem duplicatas necessárias —
// a função tolera repetição). O streak atual só conta se o dia mais recente
// de atividade for hoje ou ontem — se a pessoa não estuda há 2+ dias, o
// streak atual já zerou, mesmo que o recorde continue registrado.
export function calcularStreak(diasComAtividade: string[], hoje: Date = new Date()): Streak {
  const dias = new Set(diasComAtividade);
  if (dias.size === 0) return { atual: 0, recorde: 0 };

  const ordenados = Array.from(dias).sort();

  let recorde = 1;
  let corrente = 1;
  for (let i = 1; i < ordenados.length; i++) {
    if (diaAnterior(ordenados[i]) === ordenados[i - 1]) {
      corrente += 1;
    } else {
      corrente = 1;
    }
    recorde = Math.max(recorde, corrente);
  }

  const chaveHoje = chaveDoDia(hoje);
  const chaveOntem = diaAnterior(chaveHoje);
  const ultimoDia = ordenados[ordenados.length - 1];

  if (ultimoDia !== chaveHoje && ultimoDia !== chaveOntem) {
    return { atual: 0, recorde };
  }

  let atual = 1;
  let cursor = ultimoDia;
  for (let i = ordenados.length - 2; i >= 0; i--) {
    if (diaAnterior(cursor) === ordenados[i]) {
      atual += 1;
      cursor = ordenados[i];
    } else {
      break;
    }
  }

  return { atual, recorde };
}

// Taxa de retenção: proporção das revisões que não terminaram em "lapso"
// (a pessoa esqueceu e o FSRS jogou o cartão de volta pra reaprender).
// Não existe um log de cada revisão individual no banco — só os contadores
// acumulados de cada cartão — então essa é uma aproximação por cartão,
// documentada em DECISOES.md. Cartões sem nenhuma revisão ainda (reps = 0)
// são ignorados: incluir dariam a impressão de retenção artificialmente
// perfeita ou nula.
export function calcularTaxaRetencao(cartoes: Array<{ reps: number; lapses: number }>): number | null {
  const comHistorico = cartoes.filter((c) => c.reps > 0);
  if (comHistorico.length === 0) return null;

  const totalReps = comHistorico.reduce((soma, c) => soma + c.reps, 0);
  const totalLapsos = comHistorico.reduce((soma, c) => soma + c.lapses, 0);
  if (totalReps === 0) return null;

  return Math.max(0, Math.round(((totalReps - totalLapsos) / totalReps) * 100));
}

export interface PrevisaoConclusao {
  topicosRestantes: number;
  ritmoPorSemana: number;
  semanasRestantes: number | null;
  dataPrevista: Date | null;
}

// Ritmo = tópicos concluídos nas últimas `janelaDias`. Sem ritmo (ninguém
// concluiu nada recente), não dá pra prever — melhor dizer "sem dados
// suficientes" na tela do que arriscar uma data furada.
export function calcularPrevisaoConclusao(
  totalTopicos: number,
  topicosConcluidos: number,
  concluidosNaJanela: number,
  janelaDias: number,
  hoje: Date = new Date()
): PrevisaoConclusao {
  const topicosRestantes = Math.max(0, totalTopicos - topicosConcluidos);
  const ritmoPorSemana = (concluidosNaJanela / janelaDias) * 7;

  if (topicosRestantes === 0 || ritmoPorSemana <= 0) {
    return { topicosRestantes, ritmoPorSemana, semanasRestantes: null, dataPrevista: null };
  }

  const semanasRestantes = topicosRestantes / ritmoPorSemana;
  const dataPrevista = new Date(hoje);
  dataPrevista.setDate(dataPrevista.getDate() + Math.ceil(semanasRestantes * 7));

  return { topicosRestantes, ritmoPorSemana, semanasRestantes, dataPrevista };
}

export interface ComparacaoSemanas {
  segundosAtual: number;
  segundosAnterior: number;
  variacaoPercentual: number | null;
}

export function compararSemanas(segundosAtual: number, segundosAnterior: number): ComparacaoSemanas {
  if (segundosAnterior === 0) {
    return {
      segundosAtual,
      segundosAnterior,
      variacaoPercentual: segundosAtual > 0 ? 100 : null,
    };
  }
  const variacaoPercentual = Math.round(((segundosAtual - segundosAnterior) / segundosAnterior) * 100);
  return { segundosAtual, segundosAnterior, variacaoPercentual };
}
