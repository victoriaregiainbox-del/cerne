"use client";

import { useEffect, useRef } from "react";
import { Node, mergeAttributes } from "@tiptap/core";
import { NodeViewWrapper, ReactNodeViewRenderer, type NodeViewProps } from "@tiptap/react";
import { EditorState, type Extension } from "@codemirror/state";
import { EditorView, keymap, drawSelection, highlightActiveLine, lineNumbers } from "@codemirror/view";
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import { bracketMatching, indentOnInput, syntaxHighlighting, defaultHighlightStyle } from "@codemirror/language";
import { closeBrackets, closeBracketsKeymap, autocompletion, completeFromList, completionKeymap } from "@codemirror/autocomplete";
import { oneDark } from "@codemirror/theme-one-dark";

import { useTheme } from "@/components/providers/theme-provider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  LINGUAGENS_BLOCO_CODIGO,
  carregarLinguagem,
  obterSugestoesDaLinguagem,
} from "@/lib/notes/code-editor-langs";

// Configuração equivalente ao "basicSetup" da própria CodeMirror, montada à
// mão em vez de importar o pacote `codemirror` (que reexporta tudo isso já
// pronto) para controlar exatamente quais atalhos entram — em especial,
// omitir o keymap de busca/dobra que não faz sentido num bloco de código
// curto dentro de uma anotação.
function extensoesBase(aoMudar: (codigo: string) => void, somenteLeitura: boolean): Extension[] {
  return [
    lineNumbers(),
    history(),
    drawSelection(),
    highlightActiveLine(),
    indentOnInput(),
    bracketMatching(),
    closeBrackets(),
    syntaxHighlighting(defaultHighlightStyle, { fallback: true }),
    autocompletion(),
    keymap.of([...closeBracketsKeymap, ...defaultKeymap, ...historyKeymap, ...completionKeymap, indentWithTab]),
    EditorView.lineWrapping,
    EditorState.readOnly.of(somenteLeitura),
    EditorView.editable.of(!somenteLeitura),
    EditorView.updateListener.of((update) => {
      if (update.docChanged) aoMudar(update.state.doc.toString());
    }),
    EditorView.theme({
      "&": { fontSize: "0.8125rem" },
      ".cm-content": { fontFamily: "var(--font-mono, ui-monospace, monospace)", padding: "0.75rem 0" },
      ".cm-gutters": { backgroundColor: "transparent", border: "none" },
      ".cm-scroller": { fontFamily: "var(--font-mono, ui-monospace, monospace)" },
    }),
  ];
}

function CodeBlockNodeView({ node, updateAttributes, editor, deleteNode }: NodeViewProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const viewRef = useRef<EditorView | null>(null);
  const aoMudarRef = useRef((codigo: string) => updateAttributes({ code: codigo }));
  const { resolvido } = useTheme();
  const linguagem = (node.attrs.language as string) ?? "plaintext";
  const somenteLeitura = !editor.isEditable;

  useEffect(() => {
    aoMudarRef.current = (codigo: string) => updateAttributes({ code: codigo });
  });

  // Remonta o editor inteiro ao trocar linguagem ou tema: a CodeMirror não
  // troca a extensão de linguagem de um EditorState já existente sem
  // reconfigurar tudo, e um bloco de código é pequeno o bastante pra recriar
  // sem custo perceptível. O código digitado nunca se perde porque lemos
  // `node.attrs.code` (fonte da verdade) a cada remontagem, nunca o inverso.
  useEffect(() => {
    let cancelado = false;

    async function montar() {
      const suporteDeLinguagem = await carregarLinguagem(linguagem);
      if (cancelado || !containerRef.current) return;

      const sugestoes = obterSugestoesDaLinguagem(linguagem);
      const extensoes: Extension[] = [
        ...extensoesBase((codigo) => aoMudarRef.current(codigo), somenteLeitura),
        suporteDeLinguagem ?? [],
        // Registrado como dado da própria linguagem (não uma segunda instância
        // de autocompletion()) para que se combine com as sugestões nativas da
        // linguagem — nomes de variáveis locais, tags HTML, etc. — em vez de
        // substituí-las.
        suporteDeLinguagem && sugestoes.length > 0
          ? suporteDeLinguagem.language.data.of({ autocomplete: completeFromList(sugestoes) })
          : [],
        resolvido === "escuro" ? oneDark : [],
      ];

      viewRef.current = new EditorView({
        parent: containerRef.current,
        state: EditorState.create({ doc: node.attrs.code ?? "", extensions: extensoes }),
      });
    }

    montar();

    return () => {
      cancelado = true;
      viewRef.current?.destroy();
      viewRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- remontagem deliberada só por linguagem/tema/somenteLeitura; o código inicial vem sempre de node.attrs.code no momento da montagem, não precisa disparar remontagem por si só.
  }, [linguagem, resolvido, somenteLeitura]);

  return (
    // contentEditable=false é essencial aqui: sem isso, a div interna
    // "contenteditable" da CodeMirror fica dentro da mesma região editável do
    // Tiptap em vez de formar uma "ilha" de edição isolada — o navegador então
    // atribui as teclas digitadas ao documento do ProseMirror por fora, não ao
    // conteúdo da CodeMirror (bug real reproduzido ao testar: texto digitado
    // aparecia como um parágrafo novo depois do bloco, não dentro dele).
    <NodeViewWrapper
      className="my-2 overflow-hidden rounded-lg border border-border-strong bg-surface"
      contentEditable={false}
    >
      {editor.isEditable ? (
        <div className="flex items-center justify-between border-b border-border bg-bg-subtle px-2 py-1">
          <Select value={linguagem} onValueChange={(valor) => updateAttributes({ language: valor })}>
            <SelectTrigger
              className="h-7 w-auto gap-1 border-transparent bg-transparent px-1.5 py-0.5 text-xs text-fg-muted hover:border-border-strong"
              aria-label="Linguagem do bloco de código"
            >
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {LINGUAGENS_BLOCO_CODIGO.map((opcao) => (
                <SelectItem key={opcao.id} value={opcao.id}>
                  {opcao.rotulo}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
          <button
            type="button"
            onClick={() => deleteNode()}
            contentEditable={false}
            className="rounded px-1.5 py-0.5 text-xs text-fg-subtle hover:bg-danger-soft-bg hover:text-danger-soft-fg"
          >
            Remover bloco
          </button>
        </div>
      ) : null}
      <div ref={containerRef} className="cm-anotacao" />
    </NodeViewWrapper>
  );
}

export const CodeMirrorBlock = Node.create({
  name: "codeMirrorBlock",
  group: "block",
  atom: true,
  selectable: true,
  draggable: false,

  addAttributes() {
    return {
      code: { default: "" },
      language: { default: "javascript" },
    };
  },

  parseHTML() {
    return [{ tag: 'div[data-type="code-mirror-block"]' }];
  },

  renderHTML({ HTMLAttributes, node }) {
    return [
      "div",
      mergeAttributes(HTMLAttributes, { "data-type": "code-mirror-block", "data-language": node.attrs.language }),
      node.attrs.code ?? "",
    ];
  },

  addNodeView() {
    // stopEvent: true entrega todo evento originado dentro do node view (clique,
    // digitação, seleção) direto para a CodeMirror, sem o ProseMirror tentar
    // interpretar como comando do documento rico por fora — sem isso, cliques e
    // teclas dentro do bloco de código eram capturados pelo ProseMirror e
    // criavam um parágrafo novo em vez de editar o código.
    return ReactNodeViewRenderer(CodeBlockNodeView, { stopEvent: () => true });
  },
});
