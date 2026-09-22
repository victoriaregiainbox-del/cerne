import type { Idioma } from "@/lib/translation/types";

// Detecção "boa o suficiente" de palavras em inglês OU português, sem
// chamar nenhuma API: compara contra dois dicionários completos (não mais
// listas de frequência limitadas — ver DECISOES.md para o histórico dessa
// troca). Inglês: ~275 mil palavras (pacote "an-array-of-english-words",
// MIT). Português: ~160 mil palavras-base (radicais do dicionário
// hunspell "dictionary-pt-br" usado pelo LibreOffice, LGPLv3/MPL — extraído
// sem os sufixos/flags de conjugação do hunspell). Uma palavra só é
// identificada num idioma se aparecer no dicionário dele E não aparecer no
// do outro (evita marcar "total", "hotel" etc., que existem nos dois).
// Limitação conhecida e aceita por ora: como o dicionário de português é
// só os radicais (não as conjugações completas de cada verbo), formas
// muito conjugadas ("trabalhando", "comprou") ainda podem escapar — a
// tradução por seleção de texto não depende dessa lista e cobre qualquer
// palavra nesse meio tempo.

// As duas listas de frequência têm uma falha de origem: palavras
// funcionais de um idioma (artigos, pronomes, preposições, verbos
// auxiliares) aparecem também na lista do outro por contaminação do
// corpus, não por uso real (confirmado comparando a *posição* de cada
// palavra nas duas listas: contaminação sempre aparece em posições bem
// profundas, enquanto palavras realmente comuns no idioma ficam nas
// primeiras posições). Como a regra geral exclui qualquer palavra
// presente na lista do outro idioma, essas palavras funcionais — as mais
// comuns em qualquer frase — ficavam sem sublinhado. Corrigido com duas
// listas de exceção curadas à mão, uma por idioma, que forçam a
// identificação correta independente do que a lista do outro idioma diga.
// Palavras genuinamente ambíguas nos dois idiomas ("as", que é artigo
// feminino plural em português e também uma palavra comum em inglês)
// foram deliberadamente deixadas de fora das duas listas — mais seguro
// não marcar do que marcar errado.
const PALAVRAS_FUNCIONAIS_SEMPRE_INGLESAS = new Set([
  "the", "an",
  "you", "your", "yours", "he", "him", "his", "she", "her", "hers", "it", "its",
  "we", "us", "our", "ours", "they", "them", "their", "theirs",
  "this", "that", "these", "those", "who", "whom", "whose", "which", "what",
  "is", "are", "am", "was", "were", "be", "been", "being",
  "have", "has", "had", "having", "will", "would", "shall", "should",
  "can", "could", "may", "might", "must", "does", "did", "doing",
  "in", "on", "at", "by", "for", "with", "about", "into", "through", "during",
  "before", "after", "above", "below", "to", "from", "up", "down", "over",
  "under", "out", "off", "of",
  "and", "but", "or", "nor", "so", "yet", "if", "because", "while",
  "although", "though", "since", "unless", "until",
  "how", "when", "where", "why", "not", "all", "any", "each", "few",
  "more", "most", "other", "such", "only", "own", "same", "than", "then",
  "there", "here", "very", "just", "now", "well", "back",
]);

const PALAVRAS_FUNCIONAIS_SEMPRE_PORTUGUESAS = new Set([
  "que", "não", "para", "uma", "um", "uns", "mais", "muito", "muita", "muitos", "muitas",
  "está", "estão", "estava", "estavam", "são", "ser", "será", "seria",
  "tem", "têm", "tinha", "tinham", "fazer", "faz", "fez",
  "com", "sem", "pelo", "pela", "pelos", "pelas",
  "isso", "isto", "aquilo", "aqui", "ali", "lá",
  "então", "ainda", "também", "depois", "antes", "onde", "quando", "porque", "porquê",
  "como", "quem", "qual", "quais", "todo", "toda", "todos", "todas",
  "outro", "outra", "outros", "outras", "sempre", "nunca",
  "hoje", "ontem", "amanhã", "agora", "bem", "mal", "tudo", "nada",
  "alguém", "ninguém", "cada", "pouco", "pouca", "poucos", "poucas",
  "tanto", "tanta", "tantos", "tantas", "tão",
  "até", "desde", "durante", "sobre", "sob", "entre", "após", "contra", "perante",
  "aos", "das", "dos", "nas", "nos", "pra", "pro",
]);

// Artigos, contrações e pronomes básicos do português que, sendo tão
// curtos, às vezes ficam de fora até de um dicionário completo (o
// hunspell usado não lista "na"/"no"/"do" como palavras próprias — trata
// como regra gramatical). Sem essas palavras no conjunto de português,
// como elas também existem no dicionário de inglês (are/do genuinamente
// palavras inglesas comuns também), a regra geral erraria a identificação
// para o lado do inglês em vez de reconhecer a ambiguidade real e não
// marcar nenhum dos dois — mais seguro do que marcar errado.
const PALAVRAS_PORTUGUESAS_BASICAS_GARANTIDAS = [
  "a", "as", "o", "os", "um", "uma", "uns", "umas",
  "do", "da", "dos", "das", "no", "na", "nos", "nas",
  "ao", "aos", "à", "às", "pelo", "pela", "pelos", "pelas",
  "e", "se", "me", "te", "lhe", "lhes", "nos", "vos",
];

interface ConjuntosDePalavras {
  ingles: Set<string>;
  portugues: Set<string>;
}

let conjuntos: ConjuntosDePalavras | null = null;
let promessa: Promise<ConjuntosDePalavras> | null = null;

function carregar(): Promise<ConjuntosDePalavras> {
  if (!promessa) {
    promessa = Promise.all([
      import("@/lib/translation/data/palavras-frequentes-ingles.json"),
      import("@/lib/translation/data/palavras-frequentes-portugues.json"),
    ]).then(([ingles, portugues]) => {
      const resultado: ConjuntosDePalavras = {
        ingles: new Set(ingles.default as string[]),
        portugues: new Set([...(portugues.default as string[]), ...PALAVRAS_PORTUGUESAS_BASICAS_GARANTIDAS]),
      };
      conjuntos = resultado;
      return resultado;
    });
  }
  return promessa;
}

// Dispara o carregamento em segundo plano sem bloquear nada — chamar cedo
// (ex.: ao montar a página de anotações) evita que a primeira decoração
// apareça "atrasada".
export function prepararDeteccaoDeIdioma() {
  void carregar();
}

export function deteccaoEstaPronta(): boolean {
  return conjuntos !== null;
}

export function aoFicarPronto(callback: () => void) {
  void carregar().then(callback);
}

function normalizar(palavra: string) {
  return palavra.toLowerCase();
}

function identificar(palavra: string, conjuntosCarregados: ConjuntosDePalavras): Idioma | null {
  if (PALAVRAS_FUNCIONAIS_SEMPRE_INGLESAS.has(palavra)) return "en";
  if (PALAVRAS_FUNCIONAIS_SEMPRE_PORTUGUESAS.has(palavra)) return "pt";
  const emIngles = conjuntosCarregados.ingles.has(palavra);
  const emPortugues = conjuntosCarregados.portugues.has(palavra);
  if (emIngles && !emPortugues) return "en";
  if (emPortugues && !emIngles) return "pt";
  return null;
}

// Versão assíncrona — para uso fora de um loop síncrono (ex.: componente
// de texto fora do editor, heurística de seleção solta).
export async function identificarIdiomaDaPalavra(palavra: string): Promise<Idioma | null> {
  if (palavra.length < 2) return null;
  const normalizada = normalizar(palavra);
  const conjuntosCarregados = await carregar();
  return identificar(normalizada, conjuntosCarregados);
}

// Versão síncrona — para uso dentro do plugin do ProseMirror, que recalcula
// decorações a cada transação. Antes das listas carregarem, não identifica
// nada (fica pronto assim que "aoFicarPronto" dispara).
export function identificarIdiomaDaPalavraSync(palavra: string): Idioma | null {
  if (palavra.length < 2) return null;
  const normalizada = normalizar(palavra);
  if (PALAVRAS_FUNCIONAIS_SEMPRE_INGLESAS.has(normalizada)) return "en";
  if (PALAVRAS_FUNCIONAIS_SEMPRE_PORTUGUESAS.has(normalizada)) return "pt";
  if (!conjuntos) return null;
  return identificar(normalizada, conjuntos);
}

// Heurística para um trecho inteiro (frase/parágrafo selecionado): olha a
// proporção de palavras reconhecíveis (que aparecem em uma das duas
// listas) em cada idioma e devolve o que predominar — ou null se o texto
// não tiver palavras reconhecíveis, ou os dois idiomas empatarem.
export async function detectarIdiomaDoTrecho(texto: string): Promise<Idioma | null> {
  const conjuntosCarregados = await carregar();
  const palavras = texto.toLowerCase().match(/[a-zà-öø-ÿ']+/gi) ?? [];
  let inglesas = 0;
  let portuguesas = 0;
  for (const palavra of palavras) {
    const idioma = identificar(palavra, conjuntosCarregados);
    if (idioma === "en") inglesas += 1;
    else if (idioma === "pt") portuguesas += 1;
  }
  const reconhecidas = inglesas + portuguesas;
  if (reconhecidas === 0) return null;
  const proporcaoVencedora = Math.max(inglesas, portuguesas) / reconhecidas;
  if (proporcaoVencedora < 1 / 3) return null;
  return inglesas === portuguesas ? null : inglesas > portuguesas ? "en" : "pt";
}
