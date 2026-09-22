import { Extension } from "@tiptap/core";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";
import type { Node as NoProseMirror } from "@tiptap/pm/model";

import {
  identificarIdiomaDaPalavraSync,
  prepararDeteccaoDeIdioma,
  aoFicarPronto,
} from "@/lib/translation/deteccao-idioma";
import { preferenciaTraducaoEstaAtivada } from "@/lib/translation/preferencia-estado";

const REGEX_PALAVRA = /[A-Za-zÀ-ÖØ-öø-ÿ']+/g;
const chavePlugin = new PluginKey("traducaoAoPassarMouse");

function construirDecoracoes(doc: NoProseMirror, editavel: boolean): DecorationSet {
  if (!preferenciaTraducaoEstaAtivada()) return DecorationSet.empty;

  const decoracoes: Decoration[] = [];
  doc.descendants((node, pos) => {
    if (!node.isText || !node.text) return;
    if (node.marks.some((marca) => marca.type.name === "code")) return;

    REGEX_PALAVRA.lastIndex = 0;
    let correspondencia: RegExpExecArray | null;
    while ((correspondencia = REGEX_PALAVRA.exec(node.text))) {
      const palavra = correspondencia[0];
      const idioma = identificarIdiomaDaPalavraSync(palavra);
      if (!idioma) continue;

      const from = pos + correspondencia.index;
      const to = from + palavra.length;
      decoracoes.push(
        Decoration.inline(from, to, {
          class: "cerne-palavra-traduzivel",
          "data-cerne-traduzir": palavra,
          "data-cerne-origem": idioma,
          ...(editavel ? {} : { tabindex: "0", role: "button" }),
        })
      );
    }
  });
  return DecorationSet.create(doc, decoracoes);
}

// Sublinha discretamente palavras em inglês reconhecidas dentro da anotação
// e as marca com atributos "data-cerne-*" — o balão de tradução em si é
// tratado fora do editor, por TraducaoGlobalProvider (delegação de eventos
// no documento inteiro), para funcionar igual dentro e fora do Tiptap.
export const TraducaoAoPassarMouse = Extension.create<{ editavel: boolean }>({
  name: "traducaoAoPassarMouse",

  addOptions() {
    return { editavel: true };
  },

  addProseMirrorPlugins() {
    prepararDeteccaoDeIdioma();
    const editavel = this.options.editavel;

    return [
      new Plugin({
        key: chavePlugin,
        state: {
          init: (_config, state) => construirDecoracoes(state.doc, editavel),
          apply: (tr, decoracoesAnteriores) => {
            if (tr.getMeta(chavePlugin)) return construirDecoracoes(tr.doc, editavel);
            if (!tr.docChanged) return decoracoesAnteriores;
            return construirDecoracoes(tr.doc, editavel);
          },
        },
        props: {
          decorations(state) {
            return chavePlugin.getState(state);
          },
        },
        view(editorView) {
          // As listas de palavras carregam de forma assíncrona (import
          // dinâmico) e a preferência pode mudar a qualquer momento — os dois
          // casos forçam um recálculo das decorações já existentes.
          const recalcular = () => {
            if (editorView.isDestroyed) return;
            editorView.dispatch(editorView.state.tr.setMeta(chavePlugin, true));
          };
          aoFicarPronto(recalcular);
          window.addEventListener("cerne:preferencia-traducao-mudou", recalcular);
          return {
            destroy: () => window.removeEventListener("cerne:preferencia-traducao-mudou", recalcular),
          };
        },
      }),
    ];
  },
});
