import type { Idioma } from "@/lib/translation/types";

// Detecção "boa o suficiente" de palavras em inglês OU português, sem
// chamar nenhuma API: compara contra dois dicionários completos (não mais
// listas de frequência limitadas — ver DECISOES.md para o histórico dessa
// troca). Inglês: ~275 mil palavras (pacote "an-array-of-english-words",
// MIT). Uma palavra só é identificada num idioma se aparecer no dicionário
// dele E não aparecer no do outro (evita marcar "total", "hotel" etc., que
// existem nos dois).
//
// Português: ~325 mil entradas, mescla de duas fontes (bug real corrigido —
// ver DECISOES.md "tradução: dicionário de português trocado" para o
// diagnóstico completo). A fonte original (~160 mil radicais do hunspell
// "dictionary-pt-br", LGPLv3/MPL) era limpa mas MUITO incompleta: só listava
// infinitivos/singulares, então qualquer verbo conjugado ("trabalhando",
// "comprou") ou até substantivo comum no plural ficava de fora — e pior,
// até formas no singular básicas como "computador" e "avião" simplesmente
// não estavam lá. Trocar pra um dicionário derivado de um corpus real
// (pacote "an-array-of-portuguese-words", MIT, ~189 mil palavras, já inclui
// conjugações e plurais) resolve isso, mas esse corpus por sua vez "aprendeu"
// muitas palavras comuns do inglês por contaminação (textos bilíngues no
// corpus de origem) — sozinho, ele faria até "hello" ou "food" pararem de
// ser reconhecidos como inglês. A lista final usada aqui é a MESCLA das
// duas: a fonte antiga inteira, mais qualquer palavra nova do corpus que
// NÃO exista no dicionário de inglês — ou seja, só aproveita do corpus novo
// o que é garantidamente português puro, sem reabrir a contaminação que a
// fonte antiga (mais limpa) não tinha.
//
// Os dois dicionários vivem como JSON estático em /public/dictionaries (não
// como módulo importado de dentro de src/) e são buscados em tempo de
// execução, não importados — de propósito: um array desse tamanho (~325 mil
// strings) importado como módulo TypeScript faz o `tsc` estourar a memória
// tentando entender o tipo do arquivo inteiro (reproduzido de verdade:
// "JavaScript heap out of memory" com `.json` E com `.js`, ver DECISOES.md).
// Fora do grafo de módulos do TypeScript, o problema desaparece por
// completo — o preço é só uma requisição de rede (com cache do navegador)
// no lugar de um pedaço do bundle.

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

// Busca um dos dicionários em /public/dictionaries. No navegador, via
// `fetch` normal (fica em cache como qualquer outro asset estático). Fora
// do navegador — hoje só nos testes automatizados, que rodam em Node sem
// nenhum servidor no ar — lê o arquivo direto do disco, já que é o mesmo
// arquivo que o Next serviria.
async function buscarDicionario(nomeArquivo: string): Promise<string[]> {
  if (typeof window === "undefined") {
    const { readFile } = await import("node:fs/promises");
    const { join } = await import("node:path");
    const conteudo = await readFile(join(process.cwd(), "public", "dictionaries", nomeArquivo), "utf-8");
    return JSON.parse(conteudo) as string[];
  }
  const resposta = await fetch(`/dictionaries/${nomeArquivo}`);
  return (await resposta.json()) as string[];
}

function carregar(): Promise<ConjuntosDePalavras> {
  if (!promessa) {
    promessa = Promise.all([
      buscarDicionario("ingles.json"),
      buscarDicionario("portugues.json"),
    ]).then(([ingles, portugues]) => {
      const resultado: ConjuntosDePalavras = {
        ingles: new Set(ingles),
        portugues: new Set([...portugues, ...PALAVRAS_PORTUGUESAS_BASICAS_GARANTIDAS]),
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
