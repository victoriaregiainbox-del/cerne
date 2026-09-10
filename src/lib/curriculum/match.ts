// Decide se o que a pessoa digitou ("Python pra iniciante", "quero
// aprender inglês") corresponde a um currículo já curado, sem precisar de
// uma chamada de IA só para essa decisão — é uma comparação de texto local,
// instantânea e sem custo.

export interface EntradaCatalogo {
  slug: string;
  titulo: string;
  aliases: string[];
}

export interface ResultadoCorrespondencia {
  slug: string;
  titulo: string;
  pontuacao: number;
}

const PALAVRAS_IGNORADAS = new Set([
  "de",
  "da",
  "do",
  "das",
  "dos",
  "para",
  "pra",
  "com",
  "em",
  "a",
  "o",
  "as",
  "os",
  "e",
  "um",
  "uma",
]);

function normalizar(texto: string): string {
  return texto
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .trim();
}

function tokenizar(texto: string): string[] {
  return normalizar(texto)
    .split(/[^a-z0-9]+/)
    .filter((token) => token.length > 1 && !PALAVRAS_IGNORADAS.has(token));
}

// Pontuação simples por sobreposição de tokens (Jaccard), com bônus quando
// a entrada é literalmente igual ou contém um alias inteiro. Suficiente
// para decidir "isso é claramente Python" sem precisar de embeddings.
function pontuarContraAlias(tokensEntrada: Set<string>, alias: string): number {
  const normalizado = normalizar(alias);
  const entradaNormalizada = [...tokensEntrada].join(" ");

  if (entradaNormalizada === normalizado) return 1;

  const tokensAlias = new Set(tokenizar(alias));
  if (tokensAlias.size === 0) return 0;

  const intersecao = [...tokensAlias].filter((token) => tokensEntrada.has(token));
  const uniao = new Set([...tokensAlias, ...tokensEntrada]);

  let pontuacao = intersecao.length / uniao.size;

  if (entradaNormalizada.includes(normalizado) || normalizado.includes(entradaNormalizada)) {
    pontuacao = Math.max(pontuacao, 0.75);
  }

  return pontuacao;
}

const LIMIAR_CORRESPONDENCIA = 0.45;

export function encontrarCurriculoCurado(
  assuntoLivre: string,
  catalogo: EntradaCatalogo[]
): ResultadoCorrespondencia | null {
  const tokensEntrada = new Set(tokenizar(assuntoLivre));
  if (tokensEntrada.size === 0) return null;

  let melhor: ResultadoCorrespondencia | null = null;

  for (const entrada of catalogo) {
    const candidatos = [entrada.titulo, ...entrada.aliases];
    const pontuacao = Math.max(...candidatos.map((alias) => pontuarContraAlias(tokensEntrada, alias)));

    if (pontuacao >= LIMIAR_CORRESPONDENCIA && (!melhor || pontuacao > melhor.pontuacao)) {
      melhor = { slug: entrada.slug, titulo: entrada.titulo, pontuacao };
    }
  }

  return melhor;
}
