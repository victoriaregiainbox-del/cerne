// Detecção "boa o suficiente" de palavras em inglês, sem chamar nenhuma API:
// compara contra duas listas de frequência (10 mil palavras mais comuns em
// cada idioma — fonte: pacote "most-common-words-by-language", MIT). Uma
// palavra só é marcada como traduzível se aparecer na lista de inglês E não
// aparecer na lista de português — isso evita marcar palavras que existem
// nos dois idiomas (ex.: "total", "hotel"). O preço é não pegar palavras em
// inglês fora do top 10 mil (termos técnicos raros, por exemplo); isso é
// aceitável aqui porque a tradução por seleção de texto (que não depende
// dessa lista) continua funcionando em qualquer palavra, em qualquer lugar
// do portal.

// As duas listas de frequência têm uma falha de origem: várias palavras
// funcionais em inglês (artigos, pronomes, preposições, verbos auxiliares —
// "is", "the", "and", "are", "that"...) aparecem também na lista de
// português por contaminação do corpus (não por serem palavras portuguesas
// de verdade). Como a regra geral é "só marca se NÃO estiver na lista de
// português", essas palavras curtíssimas e comuníssimas ficavam sem
// sublinhado — exatamente o oposto do esperado, já que são as primeiras que
// aparecem em qualquer frase em inglês. Corrigido com uma lista de exceção:
// palavras funcionais do inglês confirmadas (por posição no ranking) como
// sem uso real equivalente em português ficam sempre marcadas como inglês,
// não importa o que a lista de português diga. Palavras que também são
// artigos/pronomes portugueses de verdade ("a", "as", "as", "do", "no",
// "na", "se", "me") foram deliberadamente deixadas de fora desta lista.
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
        portugues: new Set(portugues.default as string[]),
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

// Versão assíncrona — para uso fora de um loop síncrono (ex.: heurística de
// seleção de texto solta, chamada só uma vez por seleção).
export async function ehPalavraProvavelmenteIngles(palavra: string): Promise<boolean> {
  if (palavra.length < 2) return false;
  const normalizada = normalizar(palavra);
  if (PALAVRAS_FUNCIONAIS_SEMPRE_INGLESAS.has(normalizada)) return true;
  const { ingles, portugues } = await carregar();
  return ingles.has(normalizada) && !portugues.has(normalizada);
}

// Versão síncrona — para uso dentro do plugin do ProseMirror, que recalcula
// decorações a cada transação. Antes das listas carregarem, não marca nada
// (fica pronto assim que "aoFicarPronto" dispara).
export function ehPalavraProvavelmenteInglesSync(palavra: string): boolean {
  if (palavra.length < 2) return false;
  const normalizada = normalizar(palavra);
  if (PALAVRAS_FUNCIONAIS_SEMPRE_INGLESAS.has(normalizada)) return true;
  if (!conjuntos) return false;
  return conjuntos.ingles.has(normalizada) && !conjuntos.portugues.has(normalizada);
}

// Heurística para um trecho inteiro (frase/parágrafo selecionado): considera
// "provavelmente inglês" se pelo menos um terço das palavras reconhecíveis
// (que aparecem em uma das duas listas) forem inglesas. Texto sem nenhuma
// palavra reconhecível (nomes próprios, números) não ativa o botão.
export async function trechoParecerIngles(texto: string): Promise<boolean> {
  const { ingles, portugues } = await carregar();
  const palavras = texto.toLowerCase().match(/[a-zà-öø-ÿ']+/gi) ?? [];
  let reconhecidas = 0;
  let inglesas = 0;
  for (const palavra of palavras) {
    const funcionalInglesa = PALAVRAS_FUNCIONAIS_SEMPRE_INGLESAS.has(palavra);
    const emIngles = funcionalInglesa || ingles.has(palavra);
    const emPortugues = !funcionalInglesa && portugues.has(palavra);
    if (!emIngles && !emPortugues) continue;
    reconhecidas += 1;
    if (emIngles && !emPortugues) inglesas += 1;
  }
  if (reconhecidas === 0) return false;
  return inglesas / reconhecidas >= 1 / 3;
}
