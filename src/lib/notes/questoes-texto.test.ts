import { describe, expect, it } from "vitest";

import { converterTextoEmQuestoes, removerLetraDaOpcao } from "./questoes-texto";

const PERGUNTA_3 = `Pergunta 3
1 pts

Qual estrutura de dados em Python é usada para armazenar uma coleção ordenada e mutável de elementos?

a) Tupla
b) Lista
c) Conjuntos
d) Dicionário`;

const PERGUNTA_2 = `Pergunta 2

1 pts

Qual afirmação é verdadeira sobre o código a seguir em Python?

def multiplicar (a,b):
 return a*b


resultado = multiplicar(5,3) + multiplicar (2,4)

a) A função multiplicar é chamada duas vezes e os resultados são somados.
b) A função multiplicar é chamada uma vez com os argumentos (5, 3, 2, 4).
c) O código irá gerar um erro porque a função de multiplicação não aceita quatro argumentos.
d) O resultado será igual a 5*3*2*4.`;

const PERGUNTA_1 = `Pergunta 1
1 pts

Qual valor terá a variável de resultado após executar o código a seguir em Python?

número = 7
se número % 2 == 0:

resultado = "Par"
señao:
     resultado = "Impar"

a) “par”
b) "Impar"
c) 7
d) Erro de sintaxe (TypeError)`;

describe("converterTextoEmQuestoes", () => {
  it("lê cabeçalho, pontos, enunciado e alternativas de uma questão simples", () => {
    const [questao] = converterTextoEmQuestoes(PERGUNTA_3);
    expect(questao.titulo).toBe("Pergunta 3");
    expect(questao.pontos).toBe("1 pts");
    expect(questao.opcoes).toEqual(["Tupla", "Lista", "Conjuntos", "Dicionário"]);
    expect(questao.enunciado).toEqual([
      {
        tipo: "texto",
        linhas: ["Qual estrutura de dados em Python é usada para armazenar uma coleção ordenada e mutável de elementos?"],
      },
    ]);
  });

  it("separa o trecho de código do enunciado e junta blocos de código vizinhos", () => {
    const [questao] = converterTextoEmQuestoes(PERGUNTA_2);
    expect(questao.opcoes).toHaveLength(4);
    expect(questao.enunciado.map((b) => b.tipo)).toEqual(["texto", "codigo"]);
    const codigo = questao.enunciado[1].linhas.join("\n");
    expect(codigo).toContain("def multiplicar (a,b):");
    expect(codigo).toContain("resultado = multiplicar(5,3) + multiplicar (2,4)");
  });

  it("reconhece código com 'se/señao' e mantém alternativas com aspas", () => {
    const [questao] = converterTextoEmQuestoes(PERGUNTA_1);
    expect(questao.enunciado.map((b) => b.tipo)).toEqual(["texto", "codigo"]);
    expect(questao.opcoes).toEqual(["“par”", '"Impar"', "7", "Erro de sintaxe (TypeError)"]);
  });

  it("separa várias questões coladas de uma vez", () => {
    const todas = converterTextoEmQuestoes(`${PERGUNTA_1}\n\n${PERGUNTA_2}\n\n${PERGUNTA_3}`);
    expect(todas.map((q) => q.titulo)).toEqual(["Pergunta 1", "Pergunta 2", "Pergunta 3"]);
  });

  it("aceita questão sem cabeçalho, desde que tenha alternativas a), b)...", () => {
    const [questao] = converterTextoEmQuestoes("Qual a capital da França?\n\na) Paris\nb) Roma");
    expect(questao.titulo).toBe("Pergunta");
    expect(questao.pontos).toBe("");
    expect(questao.opcoes).toEqual(["Paris", "Roma"]);
  });

  it("ignora texto comum que não é uma questão", () => {
    expect(converterTextoEmQuestoes("Só uma frase qualquer.\nOutra linha.")).toEqual([]);
    expect(converterTextoEmQuestoes("Lista:\na) só uma opção")).toEqual([]);
    expect(converterTextoEmQuestoes("1) primeiro\n2) segundo")).toEqual([]);
  });
});

describe("removerLetraDaOpcao", () => {
  it("tira a letra do começo, mantendo o resto", () => {
    expect(removerLetraDaOpcao("a) Tupla")).toBe("Tupla");
    expect(removerLetraDaOpcao("(c) Conjuntos")).toBe("Conjuntos");
    expect(removerLetraDaOpcao("Dicionário")).toBe("Dicionário");
  });
});
