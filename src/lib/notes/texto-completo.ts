interface NoArvore {
  type?: string;
  text?: string;
  content?: NoArvore[];
  attrs?: {
    code?: string;
    opcoes?: string[];
    correta?: number | null;
    titulo?: string;
  };
}

// Tipos de nó que ocupam uma linha própria no texto final (parágrafo, título,
// item de lista...). Os demais (texto corrido, negrito, marca-texto) só
// concatenam no mesmo trecho.
const NOS_DE_BLOCO = new Set([
  "paragraph",
  "heading",
  "listItem",
  "blockquote",
  "codeBlock",
  "codeMirrorBlock",
  "questaoMultiplaEscolha",
  "tableRow",
]);

function letraDaOpcao(indice: number): string {
  return String.fromCharCode(97 + indice);
}

// Extrai o texto inteiro de uma anotação (Note.contentJson, formato do Tiptap)
// mantendo uma linha por parágrafo/item — diferente de extrairTextoPreview, que
// achata tudo numa linha e corta em poucos caracteres (serve só pra prévia).
// É o que alimenta a geração de questões a partir das anotações: a IA precisa
// ler o conteúdo todo, com a estrutura de parágrafos, e enxergar o gabarito das
// perguntas de múltipla escolha que a pessoa colou de um curso.
export function extrairTextoDaAnotacao(conteudo: unknown): string {
  const linhas: string[] = [];
  let linhaAtual = "";

  function fecharLinha() {
    const limpa = linhaAtual.replace(/[ \t]+/g, " ").trim();
    if (limpa) linhas.push(limpa);
    linhaAtual = "";
  }

  function visitar(no: unknown) {
    if (!no || typeof no !== "object") return;
    const noTipado = no as NoArvore;

    if (typeof noTipado.text === "string") linhaAtual += noTipado.text;

    if (noTipado.type === "hardBreak") linhaAtual += " ";

    // Bloco de código (CodeMirror): o código fica em attrs.code.
    if (noTipado.type === "codeMirrorBlock" && typeof noTipado.attrs?.code === "string") {
      fecharLinha();
      linhas.push(noTipado.attrs.code.trim());
      return;
    }

    // Pergunta de múltipla escolha colada de um curso: título, alternativas
    // com letra e, se a pessoa marcou, o gabarito.
    if (noTipado.type === "questaoMultiplaEscolha") {
      fecharLinha();
      const opcoes = Array.isArray(noTipado.attrs?.opcoes) ? noTipado.attrs.opcoes : [];
      if (noTipado.attrs?.titulo) linhas.push(noTipado.attrs.titulo);
      if (Array.isArray(noTipado.content)) {
        for (const filho of noTipado.content) visitar(filho);
        fecharLinha();
      }
      opcoes.forEach((opcao, indice) => linhas.push(`${letraDaOpcao(indice)}) ${opcao}`));
      const correta = noTipado.attrs?.correta;
      if (typeof correta === "number" && correta >= 0 && correta < opcoes.length) {
        linhas.push(`Gabarito: ${letraDaOpcao(correta)})`);
      }
      return;
    }

    const ehBloco = typeof noTipado.type === "string" && NOS_DE_BLOCO.has(noTipado.type);
    if (ehBloco) fecharLinha();

    if (Array.isArray(noTipado.content)) {
      for (const filho of noTipado.content) visitar(filho);
    }

    if (ehBloco) fecharLinha();
  }

  visitar(conteudo);
  fecharLinha();

  return linhas.join("\n");
}
