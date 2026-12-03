import { Prisma, type Dificuldade, type TipoQuestao } from "@prisma/client";

import { prisma } from "@/lib/prisma";
import type { DadosCriarQuestao, DadosConfigSimulado } from "@/lib/validation/quizzes";
import { gerarQuestoesComIA } from "@/lib/quizzes/generate-with-ai";
import { gerarQuestoesDasAnotacoes } from "@/lib/quizzes/generate-from-notes";
import { extrairTextoDaAnotacao } from "@/lib/notes/texto-completo";

class ErroPermissao extends Error {
  constructor(mensagem = "Você não tem acesso a este recurso.") {
    super(mensagem);
    this.name = "ErroPermissao";
  }
}

export { ErroPermissao };

// ---------------------------------------------------------------------
// Verificação de propriedade
// ---------------------------------------------------------------------

async function garantirDonaDaTrilha(userId: string, trackId: string) {
  const trilha = await prisma.track.findFirst({ where: { id: trackId, userId }, select: { id: true } });
  if (!trilha) throw new ErroPermissao();
  return trilha;
}

async function garantirModuloNaTrilha(userId: string, trackId: string, moduleId: string) {
  const modulo = await prisma.module.findFirst({
    where: { id: moduleId, axis: { trackId, track: { userId } } },
    select: { id: true },
  });
  if (!modulo) throw new ErroPermissao("Esse módulo não pertence a esta trilha.");
}

async function garantirDonaDaQuestao(userId: string, questionId: string) {
  const questao = await prisma.question.findFirst({
    where: { id: questionId, track: { userId } },
    select: { id: true, trackId: true },
  });
  if (!questao) throw new ErroPermissao();
  return questao;
}

async function garantirDonoDoQuiz(userId: string, quizId: string) {
  const quiz = await prisma.quiz.findFirst({
    where: { id: quizId, userId },
    select: { id: true, trackId: true, finishedAt: true },
  });
  if (!quiz) throw new ErroPermissao();
  return quiz;
}

// ---------------------------------------------------------------------
// Utilitários
// ---------------------------------------------------------------------

function embaralhar<T>(itens: T[]): T[] {
  const copia = [...itens];
  for (let indice = copia.length - 1; indice > 0; indice--) {
    const sorteado = Math.floor(Math.random() * (indice + 1));
    [copia[indice], copia[sorteado]] = [copia[sorteado], copia[indice]];
  }
  return copia;
}

function normalizarTexto(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .trim()
    .toLowerCase()
    .replace(/\s+/g, " ");
}

// Compara a resposta dada com o gabarito, com uma regra própria por tipo
// de questão. Exportada para poder ser testada isoladamente (ver
// service.test.ts) sem precisar de banco de dados.
export function compararResposta(tipo: TipoQuestao, correctAnswer: unknown, selectedAnswer: unknown): boolean {
  if (selectedAnswer === null || selectedAnswer === undefined) return false;

  switch (tipo) {
    case "MULTIPLA_ESCOLHA":
      return typeof selectedAnswer === "string" && selectedAnswer === correctAnswer;

    case "VERDADEIRO_FALSO":
      return typeof selectedAnswer === "boolean" && selectedAnswer === correctAnswer;

    case "RESPOSTA_CURTA":
      return (
        typeof selectedAnswer === "string" &&
        typeof correctAnswer === "string" &&
        normalizarTexto(selectedAnswer) === normalizarTexto(correctAnswer)
      );

    case "ASSOCIACAO": {
      if (typeof correctAnswer !== "object" || correctAnswer === null) return false;
      if (typeof selectedAnswer !== "object") return false;

      const pares = correctAnswer as Record<string, string>;
      const escolhidos = selectedAnswer as Record<string, string>;
      const chaves = Object.keys(pares);
      if (chaves.length === 0) return false;

      return chaves.every((chave) => escolhidos[chave] === pares[chave]);
    }

    default:
      return false;
  }
}

// Monta os campos "options" e "correctAnswer" (Json) do banco a partir dos
// dados em português vindos do formulário, de acordo com o tipo escolhido.
function montarOpcoesECorrecao(dados: DadosCriarQuestao): {
  options: Prisma.InputJsonValue | typeof Prisma.JsonNull;
  correctAnswer: Prisma.InputJsonValue;
} {
  switch (dados.tipo) {
    case "MULTIPLA_ESCOLHA":
      return {
        options: dados.opcoes as unknown as Prisma.InputJsonValue,
        correctAnswer: dados.opcaoCorretaId as string,
      };
    case "VERDADEIRO_FALSO":
      return { options: Prisma.JsonNull, correctAnswer: dados.respostaVerdadeiroFalso as boolean };
    case "RESPOSTA_CURTA":
      return { options: Prisma.JsonNull, correctAnswer: dados.respostaTexto as string };
    case "ASSOCIACAO":
      return {
        options: { esquerda: dados.paresEsquerda, direita: dados.paresDireita } as unknown as Prisma.InputJsonValue,
        correctAnswer: dados.paresCorretos as unknown as Prisma.InputJsonValue,
      };
  }
}

// ---------------------------------------------------------------------
// Banco de questões
// ---------------------------------------------------------------------

export async function listarQuestoesDaTrilha(
  userId: string,
  trackId: string,
  filtros?: { moduleId?: string; dificuldade?: Dificuldade }
) {
  await garantirDonaDaTrilha(userId, trackId);

  return prisma.question.findMany({
    where: {
      trackId,
      moduleId: filtros?.moduleId || undefined,
      difficulty: filtros?.dificuldade,
    },
    include: { module: { select: { id: true, title: true } } },
    orderBy: { createdAt: "desc" },
  });
}

export async function criarQuestao(userId: string, trackId: string, dados: DadosCriarQuestao) {
  await garantirDonaDaTrilha(userId, trackId);
  if (dados.moduleId) await garantirModuloNaTrilha(userId, trackId, dados.moduleId);

  const { options, correctAnswer } = montarOpcoesECorrecao(dados);

  return prisma.question.create({
    data: {
      trackId,
      moduleId: dados.moduleId || null,
      type: dados.tipo,
      statement: dados.enunciado,
      options: options === Prisma.JsonNull ? undefined : options,
      correctAnswer,
      explanation: dados.explicacao,
      difficulty: dados.dificuldade ?? "BASICO",
    },
  });
}

export async function atualizarQuestao(userId: string, questionId: string, dados: DadosCriarQuestao) {
  const questao = await garantirDonaDaQuestao(userId, questionId);
  if (dados.moduleId) await garantirModuloNaTrilha(userId, questao.trackId, dados.moduleId);

  const { options, correctAnswer } = montarOpcoesECorrecao(dados);

  return prisma.question.update({
    where: { id: questionId },
    data: {
      moduleId: dados.moduleId || null,
      type: dados.tipo,
      statement: dados.enunciado,
      options,
      correctAnswer,
      explanation: dados.explicacao,
      difficulty: dados.dificuldade ?? "BASICO",
    },
  });
}

export async function removerQuestao(userId: string, questionId: string) {
  await garantirDonaDaQuestao(userId, questionId);
  await prisma.question.delete({ where: { id: questionId } });
}

// Usado pela geração por IA: cria várias questões de uma vez, todas já
// prontas no formato do banco (ver quizzes/generate-with-ai.ts).
export async function criarQuestoesEmLote(
  userId: string,
  trackId: string,
  moduleId: string,
  questoes: {
    type: TipoQuestao;
    statement: string;
    options: Prisma.InputJsonValue | null;
    correctAnswer: Prisma.InputJsonValue;
    explanation: string;
    difficulty: Dificuldade;
  }[]
) {
  await garantirDonaDaTrilha(userId, trackId);
  await garantirModuloNaTrilha(userId, trackId, moduleId);

  await prisma.question.createMany({
    data: questoes.map((questao) => ({
      trackId,
      moduleId,
      type: questao.type,
      statement: questao.statement,
      options: questao.options ?? undefined,
      correctAnswer: questao.correctAnswer,
      explanation: questao.explanation,
      difficulty: questao.difficulty,
    })),
  });

  return prisma.question.findMany({
    where: { trackId, moduleId },
    orderBy: { createdAt: "desc" },
    take: questoes.length,
  });
}

// Busca o módulo com seu contexto pedagógico (objetivos e tópicos) e pede
// pra IA gerar um conjunto de questões variadas, já persistidas no banco.
export async function gerarQuestoesParaModulo(userId: string, trackId: string, moduleId: string) {
  await garantirDonaDaTrilha(userId, trackId);
  await garantirModuloNaTrilha(userId, trackId, moduleId);

  const [trilha, modulo] = await Promise.all([
    prisma.track.findUniqueOrThrow({ where: { id: trackId }, select: { title: true } }),
    prisma.module.findUniqueOrThrow({
      where: { id: moduleId },
      include: {
        objectives: { orderBy: { order: "asc" } },
        topics: { where: { parentTopicId: null }, orderBy: { order: "asc" } },
      },
    }),
  ]);

  const questoesGeradas = await gerarQuestoesComIA({
    trilhaTitulo: trilha.title,
    moduloTitulo: modulo.title,
    moduloDescricao: modulo.description,
    objetivos: modulo.objectives.map((objetivo) => objetivo.description),
    topicos: modulo.topics.map((topico) => topico.title),
  });

  return criarQuestoesEmLote(userId, trackId, moduleId, questoesGeradas);
}

// Anotações da pessoa que pertencem à trilha: as marcadas com a trilha
// (Note.trackId) e as de módulos dela — cobre também anotações antigas em que
// só um dos dois vínculos foi preenchido.
function filtroDeAnotacoesDaTrilha(userId: string, trackId: string, moduleId?: string): Prisma.NoteWhereInput {
  if (moduleId) return { userId, moduleId };
  return { userId, OR: [{ trackId }, { module: { axis: { trackId } } }] };
}

// Quantas anotações há na trilha e em cada módulo — alimenta o diálogo de
// "gerar questões a partir das anotações" (módulo sem anotação fica desativado).
export async function contarAnotacoesParaQuestoes(userId: string, trackId: string) {
  await garantirDonaDaTrilha(userId, trackId);

  const anotacoes = await prisma.note.findMany({
    where: filtroDeAnotacoesDaTrilha(userId, trackId),
    select: { moduleId: true },
  });

  const porModulo: Record<string, number> = {};
  for (const anotacao of anotacoes) {
    if (anotacao.moduleId) porModulo[anotacao.moduleId] = (porModulo[anotacao.moduleId] ?? 0) + 1;
  }
  return { total: anotacoes.length, porModulo };
}

// Lê o texto das anotações (da trilha toda ou de um módulo) e pede pra IA
// gerar questões de revisão baseadas nelas, já persistidas no banco. Cada
// questão fica no módulo da anotação em que se baseou.
export async function gerarQuestoesDasAnotacoesDaTrilha(
  userId: string,
  trackId: string,
  opcoes: { moduleId?: string; quantidade: number }
) {
  await garantirDonaDaTrilha(userId, trackId);
  if (opcoes.moduleId) await garantirModuloNaTrilha(userId, trackId, opcoes.moduleId);

  const [trilha, modulo, anotacoes] = await Promise.all([
    prisma.track.findUniqueOrThrow({ where: { id: trackId }, select: { title: true } }),
    opcoes.moduleId
      ? prisma.module.findUniqueOrThrow({ where: { id: opcoes.moduleId }, select: { title: true } })
      : null,
    prisma.note.findMany({
      where: filtroDeAnotacoesDaTrilha(userId, trackId, opcoes.moduleId),
      orderBy: { updatedAt: "desc" },
      select: { title: true, contentJson: true, moduleId: true },
    }),
  ]);

  const resultado = await gerarQuestoesDasAnotacoes({
    trilhaTitulo: trilha.title,
    escopo: modulo ? `módulo "${modulo.title}"` : "todas as anotações da trilha",
    anotacoes: anotacoes.map((anotacao) => ({
      titulo: anotacao.title,
      texto: extrairTextoDaAnotacao(anotacao.contentJson),
      moduleId: anotacao.moduleId,
    })),
    quantidade: opcoes.quantidade,
  });

  await prisma.question.createMany({
    data: resultado.questoes.map((questao) => ({
      trackId,
      moduleId: opcoes.moduleId ?? questao.moduleId,
      type: questao.type,
      statement: questao.statement,
      options: questao.options ?? undefined,
      correctAnswer: questao.correctAnswer,
      explanation: questao.explanation,
      difficulty: questao.difficulty,
    })),
  });

  return {
    quantidade: resultado.questoes.length,
    anotacoesUsadas: resultado.anotacoesUsadas,
    truncado: resultado.truncado,
  };
}

// ---------------------------------------------------------------------
// Simulados
// ---------------------------------------------------------------------

export async function listarSimuladosDaTrilha(userId: string, trackId: string) {
  await garantirDonaDaTrilha(userId, trackId);

  return prisma.quiz.findMany({
    where: { trackId, userId },
    orderBy: { createdAt: "desc" },
    include: { questions: { select: { id: true } } },
  });
}

export async function criarSimulado(userId: string, trackId: string, config: DadosConfigSimulado) {
  await garantirDonaDaTrilha(userId, trackId);

  if (config.moduloIds?.length) {
    for (const moduleId of config.moduloIds) {
      await garantirModuloNaTrilha(userId, trackId, moduleId);
    }
  }

  const questoesDisponiveis = await prisma.question.findMany({
    where: {
      trackId,
      moduleId: config.moduloIds?.length ? { in: config.moduloIds } : undefined,
      difficulty: config.dificuldade,
    },
    select: { id: true },
  });

  if (questoesDisponiveis.length === 0) {
    throw new Error("Não há questões cadastradas com esses filtros. Ajuste os filtros ou cadastre questões antes.");
  }

  const selecionadas = embaralhar(questoesDisponiveis).slice(0, config.quantidade);

  return prisma.quiz.create({
    data: {
      userId,
      trackId,
      title: config.titulo,
      config: {
        quantidade: selecionadas.length,
        tempoMinutos: config.tempoMinutos ?? null,
        moduloIds: config.moduloIds ?? [],
        dificuldade: config.dificuldade ?? null,
      },
      startedAt: new Date(),
      questions: {
        create: selecionadas.map((questao, indice) => ({ questionId: questao.id, order: indice })),
      },
    },
    include: { questions: true },
  });
}

export async function obterSimulado(userId: string, quizId: string) {
  const quiz = await prisma.quiz.findFirst({
    where: { id: quizId, userId },
    include: {
      track: { select: { id: true, title: true, color: true, slug: true } },
      questions: {
        orderBy: { order: "asc" },
        include: {
          question: { include: { module: { select: { id: true, title: true } } } },
        },
      },
    },
  });
  if (!quiz) throw new ErroPermissao();

  const tentativas = await prisma.questionAttempt.findMany({ where: { quizId, userId } });
  const tentativaPorQuestao = new Map(tentativas.map((tentativa) => [tentativa.questionId, tentativa]));

  const finalizado = Boolean(quiz.finishedAt);

  return {
    id: quiz.id,
    titulo: quiz.title,
    config: quiz.config as {
      quantidade: number;
      tempoMinutos: number | null;
      moduloIds: string[];
      dificuldade: Dificuldade | null;
    },
    startedAt: quiz.startedAt,
    finishedAt: quiz.finishedAt,
    scorePercent: quiz.scorePercent,
    finalizado,
    trilha: quiz.track,
    questoes: quiz.questions.map((quizQuestao) => {
      const questao = quizQuestao.question;
      const tentativa = tentativaPorQuestao.get(questao.id);

      return {
        id: questao.id,
        ordem: quizQuestao.order,
        tipo: questao.type,
        enunciado: questao.statement,
        opcoes: questao.options,
        dificuldade: questao.difficulty,
        modulo: questao.module,
        // Gabarito e explicação só são revelados depois que o simulado é
        // finalizado — enquanto a pessoa ainda está respondendo, o
        // payload da página não pode entregar a resposta certa.
        respostaCorreta: finalizado ? questao.correctAnswer : null,
        explicacao: finalizado ? questao.explanation : null,
        respostaSelecionada: tentativa?.selectedAnswer ?? null,
        acertou: finalizado ? (tentativa?.isCorrect ?? false) : null,
      };
    }),
  };
}

export async function registrarResposta(
  userId: string,
  quizId: string,
  questionId: string,
  selectedAnswer: unknown
) {
  const quiz = await garantirDonoDoQuiz(userId, quizId);
  if (quiz.finishedAt) throw new Error("Este simulado já foi finalizado.");

  const questao = await prisma.question.findFirst({
    where: { id: questionId, trackId: quiz.trackId },
  });
  if (!questao) throw new ErroPermissao("Essa questão não pertence a este simulado.");

  const isCorrect = compararResposta(questao.type, questao.correctAnswer, selectedAnswer);
  const selectedAnswerJson = (selectedAnswer ?? Prisma.JsonNull) as Prisma.InputJsonValue;

  const existente = await prisma.questionAttempt.findFirst({
    where: { userId, questionId, quizId },
  });

  if (existente) {
    return prisma.questionAttempt.update({
      where: { id: existente.id },
      data: { selectedAnswer: selectedAnswerJson, isCorrect, answeredAt: new Date() },
    });
  }

  return prisma.questionAttempt.create({
    data: { userId, questionId, quizId, selectedAnswer: selectedAnswerJson, isCorrect },
  });
}

export async function finalizarSimulado(userId: string, quizId: string) {
  const quiz = await garantirDonoDoQuiz(userId, quizId);

  const [totalQuestoes, tentativas] = await Promise.all([
    prisma.quizQuestion.count({ where: { quizId } }),
    prisma.questionAttempt.findMany({ where: { quizId, userId } }),
  ]);

  const acertos = tentativas.filter((tentativa) => tentativa.isCorrect).length;
  const scorePercent = totalQuestoes > 0 ? Math.round((acertos / totalQuestoes) * 1000) / 10 : 0;

  return prisma.quiz.update({
    where: { id: quiz.id },
    data: { finishedAt: new Date(), scorePercent },
  });
}

// ---------------------------------------------------------------------
// Prova (responder as questões da trilha de uma vez)
// ---------------------------------------------------------------------

// Corrige uma prova: a pessoa respondeu várias questões na página e envia tudo
// junto. Grava como um simulado já finalizado ("Prova — data") com uma tentativa
// por questão — assim o resultado entra no histórico de simulados, no caderno
// de erros e na taxa de acerto por módulo, igual a um simulado normal. Questão
// sem resposta conta como errada. É AQUI que o gabarito sai do servidor: antes
// disso a página só recebe enunciado e alternativas.
export async function corrigirProva(
  userId: string,
  trackId: string,
  questionIds: string[],
  respostas: Record<string, unknown>
) {
  await garantirDonaDaTrilha(userId, trackId);

  const ids = [...new Set(questionIds)];
  const questoes = await prisma.question.findMany({ where: { id: { in: ids }, trackId } });
  if (questoes.length === 0) throw new Error("Não há questões para corrigir.");

  const porId = new Map(questoes.map((questao) => [questao.id, questao]));
  const itens = ids
    .map((id) => porId.get(id))
    .filter((questao): questao is (typeof questoes)[number] => Boolean(questao))
    .map((questao) => {
      const resposta = respostas[questao.id] ?? null;
      return {
        questao,
        resposta,
        acertou: compararResposta(questao.type, questao.correctAnswer, resposta),
      };
    });

  const acertos = itens.filter((item) => item.acertou).length;
  const scorePercent = Math.round((acertos / itens.length) * 1000) / 10;
  const agora = new Date();
  const dataPorExtenso = agora.toLocaleDateString("pt-BR", { timeZone: "America/Sao_Paulo" });

  const quiz = await prisma.$transaction(async (tx) => {
    const criado = await tx.quiz.create({
      data: {
        userId,
        trackId,
        title: `Prova — ${dataPorExtenso}`,
        config: { quantidade: itens.length, tempoMinutos: null, moduloIds: [], dificuldade: null, prova: true },
        startedAt: agora,
        finishedAt: agora,
        scorePercent,
        questions: { create: itens.map((item, indice) => ({ questionId: item.questao.id, order: indice })) },
      },
    });
    await tx.questionAttempt.createMany({
      data: itens.map((item) => ({
        userId,
        questionId: item.questao.id,
        quizId: criado.id,
        selectedAnswer: (item.resposta ?? Prisma.JsonNull) as Prisma.InputJsonValue,
        isCorrect: item.acertou,
      })),
    });
    return criado;
  });

  return {
    quizId: quiz.id,
    acertos,
    total: itens.length,
    scorePercent,
    resultados: itens.map((item) => ({
      id: item.questao.id,
      acertou: item.acertou,
      respostaCorreta: item.questao.correctAnswer,
      explicacao: item.questao.explanation,
    })),
  };
}

// ---------------------------------------------------------------------
// Desempenho, pontos fracos e caderno de erros
// ---------------------------------------------------------------------

export async function obterTaxaAcertoPorModulo(userId: string, trackId: string) {
  await garantirDonaDaTrilha(userId, trackId);

  const tentativas = await prisma.questionAttempt.findMany({
    where: { userId, question: { trackId } },
    orderBy: { answeredAt: "asc" },
    include: { question: { include: { module: { select: { id: true, title: true } } } } },
  });

  // Mantém só a tentativa mais recente de cada questão — se a pessoa
  // respondeu a mesma questão em simulados diferentes, o desempenho atual
  // importa mais do que o histórico de todas as tentativas.
  const maisRecentePorQuestao = new Map<string, (typeof tentativas)[number]>();
  for (const tentativa of tentativas) {
    maisRecentePorQuestao.set(tentativa.questionId, tentativa);
  }

  const porModulo = new Map<
    string,
    { moduloId: string | null; moduloTitulo: string; total: number; acertos: number }
  >();

  for (const tentativa of maisRecentePorQuestao.values()) {
    const chave = tentativa.question.moduleId ?? "sem-modulo";
    const atual = porModulo.get(chave) ?? {
      moduloId: tentativa.question.moduleId,
      moduloTitulo: tentativa.question.module?.title ?? "Sem módulo",
      total: 0,
      acertos: 0,
    };
    atual.total += 1;
    if (tentativa.isCorrect) atual.acertos += 1;
    porModulo.set(chave, atual);
  }

  return Array.from(porModulo.values())
    .map((modulo) => ({
      ...modulo,
      taxaAcerto: modulo.total > 0 ? Math.round((modulo.acertos / modulo.total) * 100) : 0,
    }))
    .sort((a, b) => a.taxaAcerto - b.taxaAcerto);
}

export async function obterCadernoDeErros(userId: string, trackId: string) {
  await garantirDonaDaTrilha(userId, trackId);

  return prisma.question.findMany({
    where: {
      trackId,
      attempts: { some: { userId, isCorrect: false } },
    },
    include: { module: { select: { id: true, title: true } } },
    orderBy: { createdAt: "asc" },
  });
}

export async function refazerCadernoDeErros(userId: string, trackId: string) {
  await garantirDonaDaTrilha(userId, trackId);

  const questoesErradas = await obterCadernoDeErros(userId, trackId);
  if (questoesErradas.length === 0) {
    throw new Error("Não há questões erradas para refazer nesta trilha.");
  }

  const selecionadas = embaralhar(questoesErradas);

  return prisma.quiz.create({
    data: {
      userId,
      trackId,
      title: "Refazer erros",
      config: {
        quantidade: selecionadas.length,
        tempoMinutos: null,
        moduloIds: [],
        dificuldade: null,
        apenasErros: true,
      },
      startedAt: new Date(),
      questions: {
        create: selecionadas.map((questao, indice) => ({ questionId: questao.id, order: indice })),
      },
    },
  });
}
