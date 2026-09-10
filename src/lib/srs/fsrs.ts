import { fsrs, generatorParameters, createEmptyCard, Rating, State, type Card } from "ts-fsrs";
import type { EstadoFsrs } from "@prisma/client";

// Parâmetros padrão do FSRS: 90% de retenção-alvo é o valor recomendado
// pelos próprios autores do algoritmo para a maioria dos casos de uso —
// não há uma "trilha certa" para calibrar isso por matéria neste momento,
// então mantemos o padrão em vez de expor um número mágico na interface.
const parametros = generatorParameters({ enable_fuzz: true });
const agendador = fsrs(parametros);

const ESTADO_FSRS_PARA_PRISMA: Record<State, EstadoFsrs> = {
  [State.New]: "NOVO",
  [State.Learning]: "APRENDENDO",
  [State.Review]: "REVISAO",
  [State.Relearning]: "REAPRENDENDO",
};

const ESTADO_PRISMA_PARA_FSRS: Record<EstadoFsrs, State> = {
  NOVO: State.New,
  APRENDENDO: State.Learning,
  REVISAO: State.Review,
  REAPRENDENDO: State.Relearning,
};

export type NotaRevisao = "novamente" | "dificil" | "bom" | "facil";

const NOTA_PARA_RATING: Record<NotaRevisao, Rating.Again | Rating.Hard | Rating.Good | Rating.Easy> = {
  novamente: Rating.Again,
  dificil: Rating.Hard,
  bom: Rating.Good,
  facil: Rating.Easy,
};

// O subconjunto dos campos do ReviewCard do Prisma que o FSRS precisa para
// continuar o histórico de um cartão — desacoplado do client do Prisma
// pra esse módulo não depender do schema inteiro.
export interface EstadoCartao {
  due: Date;
  stability: number;
  difficulty: number;
  scheduledDays: number;
  learningSteps: number;
  reps: number;
  lapses: number;
  state: EstadoFsrs;
  lastReviewAt: Date | null;
}

function paraCardTsFsrs(cartao: EstadoCartao): Card {
  return {
    due: cartao.due,
    stability: cartao.stability,
    difficulty: cartao.difficulty,
    elapsed_days: 0,
    scheduled_days: cartao.scheduledDays,
    learning_steps: cartao.learningSteps,
    reps: cartao.reps,
    lapses: cartao.lapses,
    state: ESTADO_PRISMA_PARA_FSRS[cartao.state],
    last_review: cartao.lastReviewAt ?? undefined,
  };
}

function deCardTsFsrs(card: Card): EstadoCartao {
  return {
    due: card.due,
    stability: card.stability,
    difficulty: card.difficulty,
    scheduledDays: card.scheduled_days,
    learningSteps: card.learning_steps,
    reps: card.reps,
    lapses: card.lapses,
    state: ESTADO_FSRS_PARA_PRISMA[card.state],
    lastReviewAt: card.last_review ?? null,
  };
}

// Estado inicial de um cartão que ainda não teve nenhuma revisão.
export function cartaoNovo(agora: Date = new Date()): EstadoCartao {
  return deCardTsFsrs(createEmptyCard(agora));
}

// Aplica uma nota de revisão (Novamente/Difícil/Bom/Fácil) e devolve o
// novo estado do cartão, já pronto pra salvar no banco.
export function revisarCartao(
  cartaoAtual: EstadoCartao,
  nota: NotaRevisao,
  agora: Date = new Date()
): EstadoCartao {
  const { card } = agendador.next(paraCardTsFsrs(cartaoAtual), agora, NOTA_PARA_RATING[nota]);
  return deCardTsFsrs(card);
}

// Prévia de quando cada nota levaria o cartão a vencer de novo — usada pra
// mostrar "Novamente: 10min · Bom: 3 dias · Fácil: 8 dias" nos botões da
// fila de revisão, sem gravar nada ainda.
export function preverProximasDatas(cartaoAtual: EstadoCartao, agora: Date = new Date()) {
  const preview = agendador.repeat(paraCardTsFsrs(cartaoAtual), agora);
  return {
    novamente: preview[Rating.Again].card.due,
    dificil: preview[Rating.Hard].card.due,
    bom: preview[Rating.Good].card.due,
    facil: preview[Rating.Easy].card.due,
  };
}
