interface NoArvore {
  type?: string;
  text?: string;
  content?: NoArvore[];
}

// Extrai um resumo em texto puro do documento rico (Note.contentJson) pra
// mostrar como prévia na listagem — sem precisar montar um editor Tiptap
// (client-side) só pra renderizar um card de lista. Função pura, sem
// dependência do Prisma nem do Tiptap, fácil de testar isoladamente.
export function extrairTextoPreview(conteudo: unknown, tamanhoMaximo = 180): string {
  const partes: string[] = [];

  function visitar(no: unknown) {
    if (!no || typeof no !== "object") return;
    const noTipado = no as NoArvore;

    if (typeof noTipado.text === "string") partes.push(noTipado.text);

    if (Array.isArray(noTipado.content)) {
      for (const filho of noTipado.content) visitar(filho);
    }
  }

  visitar(conteudo);

  const texto = partes.join(" ").replace(/\s+/g, " ").trim();
  if (texto.length <= tamanhoMaximo) return texto;
  return `${texto.slice(0, tamanhoMaximo).trimEnd()}…`;
}
