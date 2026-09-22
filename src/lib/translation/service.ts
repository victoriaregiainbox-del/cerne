import {
  obterTraducaoPalavraDoCache,
  salvarTraducaoPalavraNoCache,
  obterTraducaoTextoDoCache,
  salvarTraducaoTextoNoCache,
} from "@/lib/translation/cache";
import { traduzirPalavraComClaude } from "@/lib/translation/claude-dicionario";
import { traduzirTextoComGoogle } from "@/lib/translation/google-translate";
import type { Idioma, ResultadoTraducaoPalavra, ResultadoTraducaoTexto } from "@/lib/translation/types";

// Palavra/expressão curta: usa Claude, que devolve classe gramatical e
// alternativas (é o único dos provedores avaliados que faz isso num
// formato controlado — ver DECISOES.md).
export async function obterTraducaoPalavra(
  texto: string,
  idiomaOrigem: Idioma,
  idiomaDestino: Idioma
): Promise<ResultadoTraducaoPalavra> {
  const doCache = await obterTraducaoPalavraDoCache(texto, idiomaOrigem, idiomaDestino);
  if (doCache) return doCache;

  const resultado = await traduzirPalavraComClaude(texto, idiomaOrigem, idiomaDestino);
  await salvarTraducaoPalavraNoCache(texto, idiomaOrigem, idiomaDestino, resultado);
  return resultado;
}

// Frase/parágrafo: usa Google Cloud Translation — mais barato por caractere
// e com tradução automática de qualidade para textos mais longos.
export async function obterTraducaoTexto(
  texto: string,
  idiomaOrigem: Idioma,
  idiomaDestino: Idioma
): Promise<ResultadoTraducaoTexto> {
  const doCache = await obterTraducaoTextoDoCache(texto, idiomaOrigem, idiomaDestino);
  if (doCache) return doCache;

  const resultado = await traduzirTextoComGoogle(texto, idiomaOrigem, idiomaDestino);
  await salvarTraducaoTextoNoCache(texto, idiomaOrigem, idiomaDestino, resultado);
  return resultado;
}
