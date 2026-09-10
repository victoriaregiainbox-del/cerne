import { describe, expect, it } from "vitest";

import {
  DURACAO_MAXIMA_BLOCO_MINUTOS,
  ordenarModulosTopologicamente,
  quebrarModuloEmBlocos,
  planejarCronograma,
  type ModuloParaAgendar,
  type BlocoDeEstudo,
  type FaixaDisponibilidade,
} from "./generator";

function modulo(parciais: Partial<ModuloParaAgendar> & { id: string }): ModuloParaAgendar {
  return {
    titulo: parciais.id,
    trackId: "trilha-1",
    trackTitulo: "Python",
    estimatedMinutes: 120,
    topicos: [],
    preRequisitosIds: [],
    ...parciais,
  };
}

// Disponibilidade ampla (todo dia, 8h às 22h) para os testes que não
// precisam investigar o encaixe fino de horário.
const DISPONIBILIDADE_AMPLA: FaixaDisponibilidade[] = Array.from({ length: 7 }, (_, weekday) => ({
  weekday,
  startMinute: 8 * 60,
  endMinute: 22 * 60,
}));

describe("ordenarModulosTopologicamente", () => {
  it("mantém a ordem quando não há pré-requisitos", () => {
    const modulos = [modulo({ id: "a" }), modulo({ id: "b" }), modulo({ id: "c" })];
    const ordem = ordenarModulosTopologicamente(modulos).map((m) => m.id);
    expect(ordem).toEqual(["a", "b", "c"]);
  });

  it("coloca o pré-requisito antes de quem depende dele mesmo fora de ordem", () => {
    const modulos = [
      modulo({ id: "avancado", preRequisitosIds: ["fundamentos"] }),
      modulo({ id: "fundamentos" }),
    ];
    const ordem = ordenarModulosTopologicamente(modulos).map((m) => m.id);
    expect(ordem.indexOf("fundamentos")).toBeLessThan(ordem.indexOf("avancado"));
  });

  it("respeita uma cadeia de pré-requisitos com vários níveis", () => {
    const modulos = [
      modulo({ id: "c", preRequisitosIds: ["b"] }),
      modulo({ id: "a" }),
      modulo({ id: "b", preRequisitosIds: ["a"] }),
    ];
    const ordem = ordenarModulosTopologicamente(modulos).map((m) => m.id);
    expect(ordem.indexOf("a")).toBeLessThan(ordem.indexOf("b"));
    expect(ordem.indexOf("b")).toBeLessThan(ordem.indexOf("c"));
  });

  it("ignora um pré-requisito que não está no conjunto recebido (já concluído)", () => {
    const modulos = [modulo({ id: "b", preRequisitosIds: ["ja-concluido"] })];
    const ordem = ordenarModulosTopologicamente(modulos).map((m) => m.id);
    expect(ordem).toEqual(["b"]);
  });

  it("lança um erro em português quando há um ciclo de pré-requisitos", () => {
    const modulos = [
      modulo({ id: "a", preRequisitosIds: ["b"] }),
      modulo({ id: "b", preRequisitosIds: ["a"] }),
    ];
    expect(() => ordenarModulosTopologicamente(modulos)).toThrow(/ciclo de pré-requisitos/);
  });
});

describe("quebrarModuloEmBlocos", () => {
  it("gera um único bloco por tópico quando a duração já está dentro do limite", () => {
    const blocos = quebrarModuloEmBlocos(
      modulo({
        id: "m1",
        estimatedMinutes: 90,
        topicos: [
          { id: "t1", titulo: "Sintaxe básica", estimatedMinutes: 45 },
          { id: "t2", titulo: "Tipos primitivos", estimatedMinutes: 45 },
        ],
      })
    );

    expect(blocos).toHaveLength(2);
    expect(blocos[0]).toMatchObject({ topicId: "t1", minutos: 45 });
    expect(blocos[1]).toMatchObject({ topicId: "t2", minutos: 45 });
    expect(blocos[0].titulo).toContain("Sintaxe básica");
  });

  it("nunca gera um bloco maior que a duração máxima", () => {
    const blocos = quebrarModuloEmBlocos(
      modulo({
        id: "m1",
        estimatedMinutes: 400,
        topicos: [{ id: "t1", titulo: "Tópico extenso", estimatedMinutes: 400 }],
      })
    );

    expect(blocos.length).toBeGreaterThan(1);
    for (const bloco of blocos) {
      expect(bloco.minutos).toBeLessThanOrEqual(DURACAO_MAXIMA_BLOCO_MINUTOS);
    }
    // A soma dos blocos não pode inventar nem perder minutos.
    expect(blocos.reduce((soma, b) => soma + b.minutos, 0)).toBe(400);
  });

  it("distribui a estimativa do módulo entre tópicos sem carga horária própria", () => {
    const blocos = quebrarModuloEmBlocos(
      modulo({
        id: "m1",
        estimatedMinutes: 180,
        topicos: [
          { id: "t1", titulo: "Tópico A", estimatedMinutes: null },
          { id: "t2", titulo: "Tópico B", estimatedMinutes: null },
        ],
      })
    );

    expect(blocos).toHaveLength(2);
    expect(blocos.reduce((soma, b) => soma + b.minutos, 0)).toBe(180);
  });

  it("agenda o módulo inteiro quando não há tópicos cadastrados", () => {
    const blocos = quebrarModuloEmBlocos(modulo({ id: "m1", estimatedMinutes: 60, topicos: [] }));
    expect(blocos).toHaveLength(1);
    expect(blocos[0].topicId).toBeNull();
    expect(blocos[0].minutos).toBe(60);
  });
});

describe("planejarCronograma", () => {
  it("lança um erro claro em português quando não há disponibilidade declarada", () => {
    const blocos: BlocoDeEstudo[] = [
      { moduleId: "m1", topicId: null, trackId: "trilha-1", titulo: "Bloco", minutos: 60 },
    ];

    expect(() =>
      planejarCronograma({
        blocos,
        disponibilidade: [],
        inicio: new Date("2026-01-05T10:00:00"),
        ocupados: [],
      })
    ).toThrow(/disponibilidade/i);
  });

  it("agenda os blocos respeitando a ordem topológica dos módulos de origem", () => {
    const modulos = [
      modulo({
        id: "fundamentos",
        estimatedMinutes: 60,
        topicos: [{ id: "t-fund", titulo: "Fundamentos", estimatedMinutes: 60 }],
      }),
      modulo({
        id: "avancado",
        preRequisitosIds: ["fundamentos"],
        estimatedMinutes: 60,
        topicos: [{ id: "t-avc", titulo: "Avançado", estimatedMinutes: 60 }],
      }),
    ];
    // Passa os módulos propositalmente fora de ordem para garantir que quem
    // ordena é o teste de ordenarModulosTopologicamente, não a sorte da lista.
    const ordenados = ordenarModulosTopologicamente([modulos[1], modulos[0]]);
    const blocos = ordenados.flatMap((m) => quebrarModuloEmBlocos(m));

    const resultado = planejarCronograma({
      blocos,
      disponibilidade: DISPONIBILIDADE_AMPLA,
      inicio: new Date("2026-01-05T08:00:00"), // segunda-feira
      ocupados: [],
    });

    expect(resultado.eventosPropostos).toHaveLength(2);
    const [primeiro, segundo] = resultado.eventosPropostos;
    expect(primeiro.bloco.topicId).toBe("t-fund");
    expect(segundo.bloco.topicId).toBe("t-avc");
    expect(primeiro.start.getTime()).toBeLessThan(segundo.start.getTime());
  });

  it("nunca sobrepõe um bloco novo a um evento já existente no calendário", () => {
    const blocos: BlocoDeEstudo[] = [
      { moduleId: "m1", topicId: null, trackId: "trilha-1", titulo: "Bloco único", minutos: 60 },
    ];

    // Disponível só das 8h às 10h de segunda, e já existe um evento ocupando
    // das 8h às 9h30 — só sobra espaço das 9h30 às 10h.
    const disponibilidade: FaixaDisponibilidade[] = [{ weekday: 1, startMinute: 8 * 60, endMinute: 10 * 60 }];
    const ocupados = [
      { start: new Date("2026-01-05T08:00:00"), end: new Date("2026-01-05T09:30:00") },
    ];

    const resultado = planejarCronograma({
      blocos,
      disponibilidade,
      inicio: new Date("2026-01-05T07:00:00"),
      ocupados,
    });

    expect(resultado.eventosPropostos).toHaveLength(1);
    const evento = resultado.eventosPropostos[0];
    expect(evento.start.getTime()).toBeGreaterThanOrEqual(new Date("2026-01-05T09:30:00").getTime());
    // Não pode invadir o evento existente nem ultrapassar o fim da janela.
    for (const ocupado of ocupados) {
      const sobrepoe = evento.start < ocupado.end && evento.end > ocupado.start;
      expect(sobrepoe).toBe(false);
    }
  });

  it("informa que estourou o prazo e por quantos dias quando o conteúdo não cabe até a data-alvo", () => {
    // Só uma hora por semana disponível (segundas, 8h-9h) e 10 horas de
    // conteúdo: não há como caber em um prazo de 7 dias.
    const blocos: BlocoDeEstudo[] = Array.from({ length: 10 }, (_, indice) => ({
      moduleId: "m1",
      topicId: `t${indice}`,
      trackId: "trilha-1",
      titulo: `Bloco ${indice}`,
      minutos: 60,
    }));
    const disponibilidade: FaixaDisponibilidade[] = [{ weekday: 1, startMinute: 8 * 60, endMinute: 9 * 60 }];

    const resultado = planejarCronograma({
      blocos,
      disponibilidade,
      inicio: new Date("2026-01-05T07:00:00"), // segunda-feira
      dataAlvo: new Date("2026-01-12T00:00:00"), // segunda-feira seguinte
      ocupados: [],
    });

    expect(resultado.estourouPrazo).toBe(true);
    expect(resultado.diasExcedentes).toBeGreaterThan(0);
    expect(resultado.dataPrevisaoConclusao).not.toBeNull();
    expect(resultado.dataPrevisaoConclusao!.getTime()).toBeGreaterThan(
      new Date("2026-01-12T00:00:00").getTime()
    );
    // Só o que coube até a data-alvo deve ter virado evento de verdade —
    // o resto só entra na projeção, não é criado como evento real.
    expect(resultado.eventosPropostos.length).toBeLessThan(blocos.length);
  });

  it("respeita o limite semanal de uma trilha mesmo havendo mais horário livre disponível", () => {
    const blocos: BlocoDeEstudo[] = [
      { moduleId: "m1", topicId: "t1", trackId: "trilha-1", titulo: "Bloco 1", minutos: 60 },
      { moduleId: "m1", topicId: "t2", trackId: "trilha-1", titulo: "Bloco 2", minutos: 60 },
    ];
    // Disponibilidade generosa (segunda a sexta, 8h-12h), mas a trilha só
    // pode usar 1h por semana.
    const disponibilidade: FaixaDisponibilidade[] = [1, 2, 3, 4, 5].map((weekday) => ({
      weekday,
      startMinute: 8 * 60,
      endMinute: 12 * 60,
    }));

    const resultado = planejarCronograma({
      blocos,
      disponibilidade,
      inicio: new Date("2026-01-05T07:00:00"), // segunda-feira
      ocupados: [],
      limiteSemanalPorTrilha: { "trilha-1": 60 },
    });

    // O segundo bloco só pode cair numa semana seguinte, nunca na mesma.
    expect(resultado.eventosPropostos).toHaveLength(2);
    const [primeiro, segundo] = resultado.eventosPropostos;
    const diasEntre = (segundo.start.getTime() - primeiro.start.getTime()) / (1000 * 60 * 60 * 24);
    expect(diasEntre).toBeGreaterThanOrEqual(6);
  });

  it("intercala blocos de trilhas diferentes em vez de esgotar uma para só então começar a outra", () => {
    const blocos: BlocoDeEstudo[] = [
      { moduleId: "m1", topicId: "a1", trackId: "trilha-a", titulo: "A1", minutos: 60 },
      { moduleId: "m1", topicId: "a2", trackId: "trilha-a", titulo: "A2", minutos: 60 },
      { moduleId: "m2", topicId: "b1", trackId: "trilha-b", titulo: "B1", minutos: 60 },
      { moduleId: "m2", topicId: "b2", trackId: "trilha-b", titulo: "B2", minutos: 60 },
    ];

    const resultado = planejarCronograma({
      blocos,
      disponibilidade: DISPONIBILIDADE_AMPLA,
      inicio: new Date("2026-01-05T08:00:00"),
      ocupados: [],
      limiteSemanalPorTrilha: { "trilha-a": 60, "trilha-b": 60 },
    });

    expect(resultado.eventosPropostos).toHaveLength(4);
    const trilhasNaOrdem = resultado.eventosPropostos.map((e) => e.bloco.trackId);
    // Nas duas primeiras semanas, cada trilha usa sua própria cota — ou
    // seja, uma trilha não deveria conseguir dois blocos antes da outra
    // conseguir o primeiro dela.
    expect(new Set(trilhasNaOrdem.slice(0, 2)).size).toBe(2);
  });
});
