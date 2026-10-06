// Interpretação de uma questão de múltipla escolha copiada de uma página de
// curso (ex.: "Pergunta 3 / 1 pts / enunciado / a) ... b) ... c) ... d) ...").
// Funções puras, sem DOM nem Tiptap — o editor (colar-questao.ts) usa o
// resultado para montar o bloco de questão. É o caminho de reserva quando o
// que veio na área de transferência é só texto puro, sem as bolinhas de
// seleção do HTML original.

export interface BlocoDoEnunciado {
  tipo: "texto" | "codigo";
  // Linhas do bloco, já sem as linhas em branco das pontas.
  linhas: string[];
}

export interface QuestaoDeTexto {
  titulo: string;
  pontos: string;
  enunciado: BlocoDoEnunciado[];
  opcoes: string[];
}

const REGEX_TITULO = /^Pergunta\s+\d+\b/i;
const REGEX_PONTOS = /^(\d+(?:[.,]\d+)?)\s*pts?\.?$/i;
// "a) Tupla", "b. Lista", "(c) Conjuntos" — letras de a a j.
const REGEX_OPCAO = /^\(?([a-jA-J])[).]\s+(.+)$/;

// Tira a letra do começo de uma alternativa ("a) Tupla" -> "Tupla"); o bloco
// de questão desenha as letras sozinho, então manter a do texto duplicaria.
export function removerLetraDaOpcao(texto: string): string {
  return texto.replace(/^\(?[a-jA-J][).]\s*/, "").trim();
}

function ehLinhaDeCodigo(linha: string): boolean {
  const aparada = linha.trim();
  if (!aparada) return false;
  // Frase normal termina com pontuação de texto (?, !, ou letra + ponto);
  // código quase nunca.
  if (/[?!]$/.test(aparada) || /[\p{L}\p{N}]\.$/u.test(aparada)) return false;
  if (/^\s{2,}\S/.test(linha) || /^\t/.test(linha)) return true;
  // Palavra solta com dois-pontos ("else:", "señao:", "try:") — início de bloco.
  if (/^[\p{L}_]+\s*:$/u.test(aparada)) return true;
  if (/(^|\s)(==|!=|<=|>=|\+=|-=|\*=|\/=)(\s|$)/.test(aparada)) return true;
  if (/^[\p{L}_][\p{L}\p{N}_]*\s*=\s*\S/u.test(aparada)) return true;
  if (/^(def|class|for|while|if|elif|else|try|except|finally|return|import|from|print|with|lambda)\b/.test(aparada)) return true;
  if (/^(se|senão|senao|enquanto|para)\b.*:$/i.test(aparada)) return true;
  if (/^[\p{L}_][\p{L}\p{N}_.]*\(.*\)$/u.test(aparada)) return true;
  return false;
}

// Agrupa as linhas do enunciado em blocos separados por linha em branco e
// classifica cada um como texto ou código; blocos de código vizinhos (o
// código da questão costuma ter linhas em branco no meio) viram um só.
function montarEnunciado(linhas: string[]): BlocoDoEnunciado[] {
  const grupos: string[][] = [];
  let atual: string[] = [];
  for (const linha of linhas) {
    if (linha.trim() === "") {
      if (atual.length > 0) grupos.push(atual);
      atual = [];
    } else {
      atual.push(linha);
    }
  }
  if (atual.length > 0) grupos.push(atual);

  const blocos: BlocoDoEnunciado[] = [];
  for (const grupo of grupos) {
    const codigo = grupo.every(ehLinhaDeCodigo);
    const anterior = blocos[blocos.length - 1];
    if (codigo && anterior?.tipo === "codigo") {
      anterior.linhas.push("", ...grupo);
    } else {
      blocos.push({ tipo: codigo ? "codigo" : "texto", linhas: grupo });
    }
  }
  return blocos;
}

function interpretarSegmento(linhas: string[], temCabecalho: boolean): QuestaoDeTexto | null {
  let inicio = 0;
  let titulo = "Pergunta";
  let pontos = "";

  const proximaNaoVazia = (a: number) => {
    let i = a;
    while (i < linhas.length && linhas[i].trim() === "") i += 1;
    return i;
  };

  if (temCabecalho) {
    titulo = linhas[0].trim();
    inicio = 1;
    const i = proximaNaoVazia(inicio);
    if (i < linhas.length && REGEX_PONTOS.test(linhas[i].trim())) {
      pontos = linhas[i].trim();
      inicio = i + 1;
    }
  }

  // A primeira alternativa tem que ser "a" — evita confundir uma lista
  // numerada ou letras soltas do enunciado com as opções.
  let primeira = -1;
  for (let i = inicio; i < linhas.length; i += 1) {
    const m = linhas[i].trim().match(REGEX_OPCAO);
    if (m && m[1].toLowerCase() === "a") {
      primeira = i;
      break;
    }
  }
  if (primeira < 0) return null;

  const opcoes: string[] = [];
  for (let i = primeira; i < linhas.length; i += 1) {
    const aparada = linhas[i].trim();
    if (aparada === "") continue;
    const m = aparada.match(REGEX_OPCAO);
    if (!m) break;
    opcoes.push(m[2].trim());
  }
  if (opcoes.length < 2) return null;

  return { titulo, pontos, enunciado: montarEnunciado(linhas.slice(inicio, primeira)), opcoes };
}

// Reconhece uma ou várias questões num texto colado. Devolve lista vazia
// quando o texto não parece uma questão de múltipla escolha — aí o editor
// segue com a colagem normal.
export function converterTextoEmQuestoes(texto: string): QuestaoDeTexto[] {
  const linhas = texto.replace(/\r\n?/g, "\n").split("\n");

  const indicesDeTitulo: number[] = [];
  linhas.forEach((linha, i) => {
    if (REGEX_TITULO.test(linha.trim())) indicesDeTitulo.push(i);
  });

  if (indicesDeTitulo.length === 0) {
    // Sem cabeçalho "Pergunta N", exige um enunciado antes das alternativas —
    // uma lista solta "a) ... b) ..." é só uma lista, não uma questão.
    const sozinha = interpretarSegmento(linhas, false);
    return sozinha && sozinha.enunciado.length > 0 ? [sozinha] : [];
  }

  const questoes: QuestaoDeTexto[] = [];
  indicesDeTitulo.forEach((inicio, posicao) => {
    const fim = indicesDeTitulo[posicao + 1] ?? linhas.length;
    const questao = interpretarSegmento(linhas.slice(inicio, fim), true);
    if (questao) questoes.push(questao);
  });
  return questoes;
}
