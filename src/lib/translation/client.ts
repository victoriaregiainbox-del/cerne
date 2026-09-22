import type { Idioma, ResultadoTraducaoPalavra, ResultadoTraducaoTexto } from "@/lib/translation/types";

// Cache em memória do lado do navegador — evita chamar o próprio servidor de
// novo pra a mesma palavra/trecho dentro da mesma visita (o cache "de
// verdade", que sobrevive entre visitas e pessoas, é o TranslationCache no
// banco, consultado pela rota da API).
const cachePalavra = new Map<string, ResultadoTraducaoPalavra>();
const cacheTexto = new Map<string, ResultadoTraducaoTexto>();

function chaveDeCache(texto: string, idiomaOrigem: Idioma, idiomaDestino: Idioma) {
  return `${idiomaOrigem}>${idiomaDestino}:${texto.trim().toLowerCase()}`;
}

async function chamarRota<T>(rota: string, corpo: unknown, signal?: AbortSignal): Promise<T> {
  const resposta = await fetch(rota, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(corpo),
    signal,
  });
  if (!resposta.ok) {
    const erro = (await resposta.json().catch(() => null)) as { mensagem?: string } | null;
    throw new Error(erro?.mensagem ?? "Não deu para traduzir agora. Tente de novo em instantes.");
  }
  return (await resposta.json()) as T;
}

export async function buscarTraducaoPalavra(
  texto: string,
  idiomaOrigem: Idioma,
  idiomaDestino: Idioma,
  signal?: AbortSignal
): Promise<ResultadoTraducaoPalavra> {
  const chave = chaveDeCache(texto, idiomaOrigem, idiomaDestino);
  const doCache = cachePalavra.get(chave);
  if (doCache) return doCache;

  const resultado = await chamarRota<ResultadoTraducaoPalavra>(
    "/api/traducao/palavra",
    { texto, idiomaOrigem, idiomaDestino },
    signal
  );
  cachePalavra.set(chave, resultado);
  return resultado;
}

export async function buscarTraducaoTexto(
  texto: string,
  idiomaOrigem: Idioma,
  idiomaDestino: Idioma,
  signal?: AbortSignal
): Promise<ResultadoTraducaoTexto> {
  const chave = chaveDeCache(texto, idiomaOrigem, idiomaDestino);
  const doCache = cacheTexto.get(chave);
  if (doCache) return doCache;

  const resultado = await chamarRota<ResultadoTraducaoTexto>(
    "/api/traducao/texto",
    { texto, idiomaOrigem, idiomaDestino },
    signal
  );
  cacheTexto.set(chave, resultado);
  return resultado;
}

// Pronúncia via Web Speech API do navegador — sem custo, sem chave, roda
// inteiramente no cliente. Falha silenciosamente (retorna false) em
// navegadores sem suporte, pra quem chamar decidir como avisar a pessoa.
export function falarEmIngles(texto: string): boolean {
  if (typeof window === "undefined" || !("speechSynthesis" in window)) return false;
  try {
    window.speechSynthesis.cancel();
    const fala = new SpeechSynthesisUtterance(texto);
    fala.lang = "en-US";
    window.speechSynthesis.speak(fala);
    return true;
  } catch {
    return false;
  }
}
