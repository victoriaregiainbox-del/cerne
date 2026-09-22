import type { Idioma, ResultadoTraducaoTexto } from "@/lib/translation/types";

const ENDPOINT = "https://translation.googleapis.com/language/translate2";

function obterChaveGoogle(): string {
  const chave = process.env.GOOGLE_TRANSLATE_API_KEY;
  if (!chave) {
    throw new Error(
      "GOOGLE_TRANSLATE_API_KEY não configurada. Ela é necessária para traduzir frases e parágrafos."
    );
  }
  return chave;
}

// Desescapa entidades HTML que a Cloud Translation API devolve por padrão no
// corpo da tradução (format=text já evita a maior parte, mas nomes próprios
// com "&" etc. ainda podem vir escapados em alguns casos).
function desescaparEntidades(texto: string): string {
  return texto
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

// Tradução de frases/parágrafos via Google Cloud Translation (API v2, REST
// simples com chave de API — não exige conta de serviço/OAuth, mais fácil
// para configurar num projeto pequeno).
export async function traduzirTextoComGoogle(
  texto: string,
  idiomaOrigem: Idioma,
  idiomaDestino: Idioma
): Promise<ResultadoTraducaoTexto> {
  const chave = obterChaveGoogle();

  const resposta = await fetch(`${ENDPOINT}?key=${chave}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      q: texto,
      source: idiomaOrigem,
      target: idiomaDestino,
      format: "text",
    }),
  });

  if (!resposta.ok) {
    const corpoErro = await resposta.text().catch(() => "");
    throw new Error(`Falha ao chamar a Google Cloud Translation (status ${resposta.status}): ${corpoErro}`);
  }

  const dados = (await resposta.json()) as {
    data?: { translations?: Array<{ translatedText: string; detectedSourceLanguage?: string }> };
  };
  const traducao = dados.data?.translations?.[0];
  if (!traducao) throw new Error("A Google Cloud Translation não retornou nenhuma tradução.");

  return {
    traducao: desescaparEntidades(traducao.translatedText),
    idiomaDetectado: (traducao.detectedSourceLanguage as Idioma | undefined) ?? idiomaOrigem,
  };
}
