export type Idioma = "en" | "pt";

// Resultado de uma tradução de palavra/expressão curta (via Claude) — traz
// dado de dicionário que um tradutor puro não devolve.
export interface ResultadoTraducaoPalavra {
  traducaoPrincipal: string;
  alternativas: string[];
  classeGramatical: string;
  exemplo: string;
  idiomaDetectado: Idioma;
}

// Resultado de uma tradução de frase/parágrafo (via Google Cloud Translation).
export interface ResultadoTraducaoTexto {
  traducao: string;
  idiomaDetectado: Idioma;
}
