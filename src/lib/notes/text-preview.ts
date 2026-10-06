interface NoArvore {
  type?: string;
  text?: string;
  content?: NoArvore[];
  attrs?: { code?: string; opcoes?: string[] };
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

    // Bloco de código (CodeMirror): guarda o conteúdo em attrs.code, não em
    // filhos de texto normais do ProseMirror, então precisa de um caso à parte.
    if (noTipado.type === "codeMirrorBlock" && typeof noTipado.attrs?.code === "string") {
      partes.push(noTipado.attrs.code);
    }

    if (Array.isArray(noTipado.content)) {
      for (const filho of noTipado.content) visitar(filho);
    }

    // Pergunta de múltipla escolha: as alternativas ficam em attrs.opcoes.
    if (noTipado.type === "questaoMultiplaEscolha" && Array.isArray(noTipado.attrs?.opcoes)) {
      partes.push(noTipado.attrs.opcoes.join(" · "));
    }
  }

  visitar(conteudo);

  const texto = partes.join(" ").replace(/\s+/g, " ").trim();
  if (texto.length <= tamanhoMaximo) return texto;
  return `${texto.slice(0, tamanhoMaximo).trimEnd()}…`;
}
