import { addDays, differenceInCalendarDays } from "date-fns";

import { prisma } from "@/lib/prisma";
import { ErroPermissao } from "@/lib/planning/errors";

// ---------------------------------------------------------------------------
// Gerador de cronograma.
//
// O arquivo mistura duas camadas de propósito:
//   1. Lógica pura (sem banco): ordenação topológica de módulos, quebra de
//      módulo em blocos de estudo, e alocação dos blocos nos horários livres.
//      Essa parte é o que tem mais chance de esconder um bug sutil, por isso
//      é coberta por generator.test.ts sem precisar de banco de dados.
//   2. Orquestração com Prisma (gerarCronograma): busca os dados da trilha,
//      chama a lógica pura, e persiste os CalendarEvent resultantes.
//
// Observação sobre fuso horário: como o restante do código de sessões de
// estudo (src/lib/tracks/sessions.ts), a matemática de datas aqui usa o
// horário local do processo Node (getDay/getHours), não converte de fato
// para o fuso salvo em User.timezone. É uma simplificação consciente,
// consistente com o padrão já existente no projeto.
// ---------------------------------------------------------------------------

export const DURACAO_MINIMA_BLOCO_MINUTOS = 45;
export const DURACAO_MAXIMA_BLOCO_MINUTOS = 90;
export const DURACAO_IDEAL_BLOCO_MINUTOS = 60;

// Sem data-alvo, tentamos encaixar o conteúdo dentro desse horizonte antes de
// considerar "sem previsão de conclusão". Se estourar mesmo esse horizonte
// (disponibilidade muito curta para o volume de conteúdo), a segunda janela
// abaixo dá mais tempo só para calcular uma data prevista informativa.
export const HORIZONTE_SEM_DATA_ALVO_DIAS = 180;
export const HORIZONTE_EXTENSAO_PROJECAO_DIAS = 365;

export interface FaixaDisponibilidade {
  weekday: number; // 0 (domingo) a 6 (sábado)
  startMinute: number; // minutos desde 00:00
  endMinute: number;
}

export interface IntervaloOcupado {
  start: Date;
  end: Date;
}

export interface TopicoParaAgendar {
  id: string;
  titulo: string;
  estimatedMinutes: number | null;
}

export interface ModuloParaAgendar {
  id: string;
  titulo: string;
  trackId: string;
  trackTitulo: string;
  estimatedMinutes: number;
  topicos: TopicoParaAgendar[];
  preRequisitosIds: string[];
}

export interface BlocoDeEstudo {
  // Presente quando o bloco é o remanejamento de um CalendarEvent já
  // existente (ver replanejamento.ts) — nesse caso a alocação atualiza o
  // evento em vez de criar um novo.
  eventoExistenteId?: string;
  moduleId: string | null;
  topicId: string | null;
  trackId: string;
  titulo: string;
  minutos: number;
}

// ---------------------------------------------------------------------------
// 1. Ordenação topológica dos módulos (respeita pré-requisitos)
// ---------------------------------------------------------------------------

export function ordenarModulosTopologicamente<T extends { id: string; preRequisitosIds: string[] }>(
  modulos: T[]
): T[] {
  const porId = new Map(modulos.map((modulo) => [modulo.id, modulo]));
  const grauEntrada = new Map<string, number>(modulos.map((modulo) => [modulo.id, 0]));
  const dependentesDoPreRequisito = new Map<string, string[]>();

  for (const modulo of modulos) {
    for (const preRequisitoId of modulo.preRequisitosIds) {
      // Pré-requisito fora do conjunto recebido (ex.: módulo já concluído,
      // que nem entrou na lista de "pendentes") conta como já satisfeito.
      if (!porId.has(preRequisitoId)) continue;

      grauEntrada.set(modulo.id, (grauEntrada.get(modulo.id) ?? 0) + 1);
      dependentesDoPreRequisito.set(preRequisitoId, [
        ...(dependentesDoPreRequisito.get(preRequisitoId) ?? []),
        modulo.id,
      ]);
    }
  }

  const fila = modulos.filter((modulo) => (grauEntrada.get(modulo.id) ?? 0) === 0).map((m) => m.id);
  const ordemIds: string[] = [];

  while (fila.length > 0) {
    const atualId = fila.shift()!;
    ordemIds.push(atualId);

    for (const dependenteId of dependentesDoPreRequisito.get(atualId) ?? []) {
      const novoGrau = (grauEntrada.get(dependenteId) ?? 0) - 1;
      grauEntrada.set(dependenteId, novoGrau);
      if (novoGrau === 0) fila.push(dependenteId);
    }
  }

  if (ordemIds.length !== modulos.length) {
    throw new Error(
      "Não foi possível montar o cronograma: há um ciclo de pré-requisitos entre os módulos."
    );
  }

  return ordemIds.map((id) => porId.get(id)!);
}

// ---------------------------------------------------------------------------
// 2. Quebra de um módulo em blocos de estudo
// ---------------------------------------------------------------------------

// Divide uma quantidade de minutos em blocos que nunca passam de
// DURACAO_MAXIMA_BLOCO_MINUTOS, tentando manter poucos blocos (por isso a
// divisão usa a duração máxima, não a ideal, como referência de quantidade).
function dividirEmBlocos(minutosTotais: number): number[] {
  if (minutosTotais <= 0) return [];
  if (minutosTotais <= DURACAO_MAXIMA_BLOCO_MINUTOS) return [minutosTotais];

  const quantidadeDeBlocos = Math.ceil(minutosTotais / DURACAO_MAXIMA_BLOCO_MINUTOS);
  const base = Math.floor(minutosTotais / quantidadeDeBlocos);
  const resto = minutosTotais % quantidadeDeBlocos;

  return Array.from({ length: quantidadeDeBlocos }, (_, indice) => base + (indice < resto ? 1 : 0));
}

export function quebrarModuloEmBlocos(modulo: ModuloParaAgendar): BlocoDeEstudo[] {
  // Módulo sem tópicos cadastrados (ou nenhum pendente): agenda o módulo
  // inteiro como uma sequência de blocos genéricos.
  if (modulo.topicos.length === 0) {
    return dividirEmBlocos(modulo.estimatedMinutes).map((minutos, indice, lista) => ({
      moduleId: modulo.id,
      topicId: null,
      trackId: modulo.trackId,
      titulo:
        lista.length > 1
          ? `${modulo.trackTitulo} — ${modulo.titulo} (parte ${indice + 1} de ${lista.length})`
          : `${modulo.trackTitulo} — ${modulo.titulo}`,
      minutos,
    }));
  }

  // Tópicos sem carga horária própria dividem entre si o que sobrar da
  // estimativa do módulo depois de descontar os tópicos que já têm um
  // valor declarado — assim a soma dos blocos do módulo tende à estimativa
  // total do módulo em vez de inflar ou de ignorá-la.
  const somaDeclarada = modulo.topicos.reduce((soma, topico) => soma + (topico.estimatedMinutes ?? 0), 0);
  const topicosSemEstimativa = modulo.topicos.filter(
    (topico) => !topico.estimatedMinutes || topico.estimatedMinutes <= 0
  ).length;
  const minutosRestantes = Math.max(modulo.estimatedMinutes - somaDeclarada, 0);
  const minutosPadraoPorTopico =
    topicosSemEstimativa > 0
      ? Math.max(DURACAO_MINIMA_BLOCO_MINUTOS, Math.round(minutosRestantes / topicosSemEstimativa))
      : DURACAO_IDEAL_BLOCO_MINUTOS;

  return modulo.topicos.flatMap((topico) => {
    const minutosDoTopico =
      topico.estimatedMinutes && topico.estimatedMinutes > 0 ? topico.estimatedMinutes : minutosPadraoPorTopico;

    return dividirEmBlocos(minutosDoTopico).map((minutos, indice, lista) => ({
      moduleId: modulo.id,
      topicId: topico.id,
      trackId: modulo.trackId,
      titulo:
        lista.length > 1
          ? `${modulo.trackTitulo} — ${topico.titulo} (parte ${indice + 1} de ${lista.length})`
          : `${modulo.trackTitulo} — ${topico.titulo}`,
      minutos,
    }));
  });
}

// ---------------------------------------------------------------------------
// 3. Alocação dos blocos nos horários livres
// ---------------------------------------------------------------------------

function inicioDoDia(data: Date): Date {
  const copia = new Date(data);
  copia.setHours(0, 0, 0, 0);
  return copia;
}

function horarioNoDia(dia: Date, minutosDoDia: number): Date {
  const copia = inicioDoDia(dia);
  copia.setMinutes(minutosDoDia);
  return copia;
}

function chaveDaSemana(data: Date): string {
  const inicio = inicioDoDia(data);
  inicio.setDate(inicio.getDate() - inicio.getDay());
  return inicio.toISOString().slice(0, 10);
}

// Subtrai os intervalos ocupados de uma janela de tempo, devolvendo os
// pedaços livres restantes (pode devolver 0, 1 ou vários pedaços).
function subtrairOcupados(
  janela: { start: Date; end: Date },
  ocupados: IntervaloOcupado[]
): { start: Date; end: Date }[] {
  const relevantes = ocupados
    .filter((ocupado) => ocupado.end > janela.start && ocupado.start < janela.end)
    .sort((a, b) => a.start.getTime() - b.start.getTime());

  const livres: { start: Date; end: Date }[] = [];
  let cursor = janela.start;

  for (const ocupado of relevantes) {
    if (ocupado.start > cursor) {
      livres.push({ start: cursor, end: ocupado.start < janela.end ? ocupado.start : janela.end });
    }
    if (ocupado.end > cursor) cursor = ocupado.end;
    if (cursor >= janela.end) break;
  }

  if (cursor < janela.end) livres.push({ start: cursor, end: janela.end });

  return livres.filter((livre) => livre.end > livre.start);
}

// Dado o estado atual (semana corrente, minutos já usados por trilha nessa
// semana, tempo livre restante no intervalo atual), escolhe qual bloco
// pendente agendar agora. Varre a lista em ordem e só "pula a fila" de uma
// trilha para tentar outra — nunca troca a ordem relativa dos blocos de uma
// mesma trilha entre si (isso preservaria pré-requisitos e ordem dos
// tópicos). Devolve o índice escolhido, ou -1 se nenhum bloco cabe agora.
function proximoBlocoElegivel(
  pendentes: BlocoDeEstudo[],
  semanaChave: string,
  limiteSemanalPorTrilha: Record<string, number | null> | undefined,
  minutosUsadosPorSemana: Map<string, number>,
  tempoDisponivelMs: number
): number {
  const trilhasBloqueadasNestaRodada = new Set<string>();

  for (let indice = 0; indice < pendentes.length; indice++) {
    const bloco = pendentes[indice];
    if (trilhasBloqueadasNestaRodada.has(bloco.trackId)) continue;

    const limiteSemanal = limiteSemanalPorTrilha?.[bloco.trackId] ?? null;
    if (limiteSemanal != null) {
      const chave = `${bloco.trackId}:${semanaChave}`;
      const usados = minutosUsadosPorSemana.get(chave) ?? 0;
      if (usados + bloco.minutos > limiteSemanal) {
        trilhasBloqueadasNestaRodada.add(bloco.trackId);
        continue;
      }
    }

    if (bloco.minutos * 60_000 > tempoDisponivelMs) {
      trilhasBloqueadasNestaRodada.add(bloco.trackId);
      continue;
    }

    return indice;
  }

  return -1;
}

interface ResultadoDistribuicao {
  eventosPropostos: { bloco: BlocoDeEstudo; start: Date; end: Date }[];
  blocosRestantes: BlocoDeEstudo[];
  ocupadosAtualizados: IntervaloOcupado[];
}

function distribuirBlocosNasFaixas(params: {
  blocos: BlocoDeEstudo[];
  disponibilidade: FaixaDisponibilidade[];
  inicio: Date;
  limite: Date;
  ocupadosIniciais: IntervaloOcupado[];
  limiteSemanalPorTrilha?: Record<string, number | null>;
}): ResultadoDistribuicao {
  const pendentes = [...params.blocos];
  const ocupados = [...params.ocupadosIniciais];
  const eventosPropostos: { bloco: BlocoDeEstudo; start: Date; end: Date }[] = [];
  const minutosUsadosPorSemana = new Map<string, number>();

  const faixasPorDiaDaSemana = new Map<number, FaixaDisponibilidade[]>();
  for (const faixa of params.disponibilidade) {
    faixasPorDiaDaSemana.set(faixa.weekday, [...(faixasPorDiaDaSemana.get(faixa.weekday) ?? []), faixa]);
  }
  for (const faixas of faixasPorDiaDaSemana.values()) faixas.sort((a, b) => a.startMinute - b.startMinute);

  let dia = inicioDoDia(params.inicio);

  while (pendentes.length > 0 && dia.getTime() < params.limite.getTime()) {
    const faixasHoje = faixasPorDiaDaSemana.get(dia.getDay()) ?? [];

    for (const faixa of faixasHoje) {
      if (pendentes.length === 0) break;

      let janelaInicio = horarioNoDia(dia, faixa.startMinute);
      const janelaFim = horarioNoDia(dia, faixa.endMinute);
      if (janelaFim <= params.inicio) continue; // toda a janela já passou
      if (janelaInicio < params.inicio) janelaInicio = params.inicio;

      const fimEfetivo = janelaFim > params.limite ? params.limite : janelaFim;
      if (fimEfetivo <= janelaInicio) continue;

      const livres = subtrairOcupados({ start: janelaInicio, end: fimEfetivo }, ocupados);

      for (const livre of livres) {
        let cursor = livre.start;

        while (pendentes.length > 0) {
          const tempoDisponivelMs = livre.end.getTime() - cursor.getTime();
          if (tempoDisponivelMs <= 0) break;

          const indiceEscolhido = proximoBlocoElegivel(
            pendentes,
            chaveDaSemana(cursor),
            params.limiteSemanalPorTrilha,
            minutosUsadosPorSemana,
            tempoDisponivelMs
          );
          if (indiceEscolhido === -1) break;

          const bloco = pendentes[indiceEscolhido];
          const start = cursor;
          const end = new Date(cursor.getTime() + bloco.minutos * 60_000);

          eventosPropostos.push({ bloco, start, end });
          ocupados.push({ start, end });

          const limiteSemanal = params.limiteSemanalPorTrilha?.[bloco.trackId] ?? null;
          if (limiteSemanal != null) {
            const chave = `${bloco.trackId}:${chaveDaSemana(cursor)}`;
            minutosUsadosPorSemana.set(chave, (minutosUsadosPorSemana.get(chave) ?? 0) + bloco.minutos);
          }

          cursor = end;
          pendentes.splice(indiceEscolhido, 1);
        }
      }
    }

    dia = addDays(dia, 1);
  }

  return { eventosPropostos, blocosRestantes: pendentes, ocupadosAtualizados: ocupados };
}

export interface ResultadoPlanejamento {
  eventosPropostos: { bloco: BlocoDeEstudo; start: Date; end: Date }[];
  blocosNaoAlocados: BlocoDeEstudo[];
  dataPrevisaoConclusao: Date | null;
  estourouPrazo: boolean;
  diasExcedentes: number;
}

// Função pura central: recebe os blocos já quebrados e ordenados, a
// disponibilidade, e devolve onde cada bloco cairia no calendário. Não fala
// com o banco — é o que generator.test.ts exercita diretamente.
export function planejarCronograma(input: {
  blocos: BlocoDeEstudo[];
  disponibilidade: FaixaDisponibilidade[];
  inicio: Date;
  dataAlvo?: Date | null;
  ocupados: IntervaloOcupado[];
  limiteSemanalPorTrilha?: Record<string, number | null>;
}): ResultadoPlanejamento {
  if (input.disponibilidade.length === 0) {
    throw new Error(
      "Você ainda não declarou nenhuma disponibilidade semanal. Configure seus horários livres antes de gerar um cronograma."
    );
  }

  if (input.blocos.length === 0) {
    return {
      eventosPropostos: [],
      blocosNaoAlocados: [],
      dataPrevisaoConclusao: null,
      estourouPrazo: false,
      diasExcedentes: 0,
    };
  }

  const temPrazo = Boolean(input.dataAlvo);
  const limitePrazo = input.dataAlvo ?? addDays(input.inicio, HORIZONTE_SEM_DATA_ALVO_DIAS);

  const primeiraPassada = distribuirBlocosNasFaixas({
    blocos: input.blocos,
    disponibilidade: input.disponibilidade,
    inicio: input.inicio,
    limite: limitePrazo,
    ocupadosIniciais: input.ocupados,
    limiteSemanalPorTrilha: input.limiteSemanalPorTrilha,
  });

  let dataPrevisaoConclusao = primeiraPassada.eventosPropostos.at(-1)?.end ?? null;
  let estourouPrazo = false;
  let diasExcedentes = 0;
  let blocosNaoAlocados = primeiraPassada.blocosRestantes;

  if (primeiraPassada.blocosRestantes.length > 0) {
    // Não cabe tudo até o prazo (ou até o horizonte padrão, se não há
    // prazo). Continua simulando só para descobrir a data prevista de
    // conclusão real — sem criar eventos além do prazo.
    const limiteExtendido = addDays(limitePrazo, HORIZONTE_EXTENSAO_PROJECAO_DIAS);
    const segundaPassada = distribuirBlocosNasFaixas({
      blocos: primeiraPassada.blocosRestantes,
      disponibilidade: input.disponibilidade,
      inicio: limitePrazo,
      limite: limiteExtendido,
      ocupadosIniciais: primeiraPassada.ocupadosAtualizados,
      limiteSemanalPorTrilha: input.limiteSemanalPorTrilha,
    });

    if (segundaPassada.eventosPropostos.length > 0) {
      dataPrevisaoConclusao = segundaPassada.eventosPropostos.at(-1)!.end;
    }
    blocosNaoAlocados = segundaPassada.blocosRestantes;

    if (temPrazo && dataPrevisaoConclusao) {
      estourouPrazo = true;
      diasExcedentes = Math.max(0, differenceInCalendarDays(dataPrevisaoConclusao, limitePrazo));
    }
  }

  return {
    eventosPropostos: primeiraPassada.eventosPropostos,
    blocosNaoAlocados,
    dataPrevisaoConclusao,
    estourouPrazo,
    diasExcedentes,
  };
}

// ---------------------------------------------------------------------------
// 4. Orquestração com Prisma
// ---------------------------------------------------------------------------

export function normalizarDisponibilidade(json: unknown): FaixaDisponibilidade[] {
  if (!Array.isArray(json)) return [];

  return json
    .filter(
      (item): item is FaixaDisponibilidade =>
        typeof item === "object" &&
        item !== null &&
        typeof (item as FaixaDisponibilidade).weekday === "number" &&
        typeof (item as FaixaDisponibilidade).startMinute === "number" &&
        typeof (item as FaixaDisponibilidade).endMinute === "number" &&
        (item as FaixaDisponibilidade).endMinute > (item as FaixaDisponibilidade).startMinute
    )
    .map((item) => ({ weekday: item.weekday, startMinute: item.startMinute, endMinute: item.endMinute }));
}

async function buscarTrilhasParaAgendamento(userId: string, trackId?: string) {
  const trilhas = await prisma.track.findMany({
    where: trackId ? { id: trackId, userId } : { userId, status: "ATIVA" },
    orderBy: { createdAt: "asc" },
    include: {
      axes: {
        orderBy: { order: "asc" },
        include: {
          modules: {
            orderBy: { order: "asc" },
            include: {
              topics: { where: { parentTopicId: null }, orderBy: { order: "asc" } },
              prerequisitesOf: { select: { prerequisiteModuleId: true } },
            },
          },
        },
      },
    },
  });

  if (trackId && trilhas.length === 0) throw new ErroPermissao("Trilha não encontrada.");
  return trilhas;
}

export interface ResumoGeracaoCronograma {
  blocosCriados: number;
  blocosNaoAlocados: number;
  dataPrevisaoConclusao: Date | null;
  estourouPrazo: boolean;
  diasExcedentes: number;
  mensagem?: string;
}

export async function gerarCronograma(
  userId: string,
  opcoes: { trackId?: string } = {}
): Promise<ResumoGeracaoCronograma> {
  const trilhas = await buscarTrilhasParaAgendamento(userId, opcoes.trackId);

  if (trilhas.length === 0) {
    throw new Error(
      opcoes.trackId
        ? "Trilha não encontrada."
        : "Você não tem nenhuma trilha ativa para gerar um cronograma."
    );
  }

  const usuario = await prisma.user.findUniqueOrThrow({
    where: { id: userId },
    select: { availability: true, weeklyHoursAvailable: true },
  });
  const disponibilidade = normalizarDisponibilidade(usuario.availability);

  const modulosPendentes: ModuloParaAgendar[] = [];
  const limiteSemanalPorTrilha: Record<string, number | null> = {};
  let dataAlvo: Date | null = null;

  for (const trilha of trilhas) {
    const horasSemanais = trilha.weeklyHours ?? usuario.weeklyHoursAvailable ?? null;
    limiteSemanalPorTrilha[trilha.id] = horasSemanais != null ? horasSemanais * 60 : null;

    if (trilha.examDate && (!dataAlvo || trilha.examDate < dataAlvo)) {
      dataAlvo = trilha.examDate;
    }

    for (const eixo of trilha.axes) {
      for (const modulo of eixo.modules) {
        const topicosPendentes = modulo.topics.filter(
          (topico) => topico.status !== "CONCLUIDO" && topico.status !== "DOMINADO"
        );
        // Módulo com tópicos cadastrados e todos já concluídos: nada a agendar.
        if (modulo.topics.length > 0 && topicosPendentes.length === 0) continue;

        modulosPendentes.push({
          id: modulo.id,
          titulo: modulo.title,
          trackId: trilha.id,
          trackTitulo: trilha.title,
          estimatedMinutes: modulo.estimatedMinutes,
          topicos: topicosPendentes.map((topico) => ({
            id: topico.id,
            titulo: topico.title,
            estimatedMinutes: topico.estimatedMinutes,
          })),
          preRequisitosIds: modulo.prerequisitesOf.map((p) => p.prerequisiteModuleId),
        });
      }
    }
  }

  if (modulosPendentes.length === 0) {
    return {
      blocosCriados: 0,
      blocosNaoAlocados: 0,
      dataPrevisaoConclusao: null,
      estourouPrazo: false,
      diasExcedentes: 0,
      mensagem: "Todo o conteúdo já foi concluído — não há nada para agendar.",
    };
  }

  if (disponibilidade.length === 0) {
    throw new Error(
      "Você ainda não declarou nenhuma disponibilidade semanal. Configure seus horários livres antes de gerar um cronograma."
    );
  }

  const modulosOrdenados = ordenarModulosTopologicamente(
    modulosPendentes.map((modulo) => ({ ...modulo, id: modulo.id, preRequisitosIds: modulo.preRequisitosIds }))
  );
  const blocos = modulosOrdenados.flatMap((modulo) => quebrarModuloEmBlocos(modulo));

  const agora = new Date();
  const eventosExistentes = await prisma.calendarEvent.findMany({
    where: { userId, end: { gte: agora } },
    select: { start: true, end: true },
  });

  const resultado = planejarCronograma({
    blocos,
    disponibilidade,
    inicio: agora,
    dataAlvo,
    ocupados: eventosExistentes,
    limiteSemanalPorTrilha,
  });

  if (resultado.eventosPropostos.length > 0) {
    await prisma.calendarEvent.createMany({
      data: resultado.eventosPropostos.map(({ bloco, start, end }) => ({
        userId,
        trackId: bloco.trackId,
        topicId: bloco.topicId,
        title: bloco.titulo,
        start,
        end,
        source: "PORTAL",
      })),
    });
  }

  return {
    blocosCriados: resultado.eventosPropostos.length,
    blocosNaoAlocados: resultado.blocosNaoAlocados.length,
    dataPrevisaoConclusao: resultado.dataPrevisaoConclusao,
    estourouPrazo: resultado.estourouPrazo,
    diasExcedentes: resultado.diasExcedentes,
  };
}

export { distribuirBlocosNasFaixas };
