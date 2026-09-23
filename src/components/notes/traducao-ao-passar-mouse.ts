import { Extension } from "@tiptap/core";
import { Plugin, PluginKey, type Transaction } from "@tiptap/pm/state";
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

// Decorações das palavras dentro do intervalo [desde, ate] do documento.
function decorarIntervalo(doc: NoProseMirror, desde: number, ate: number, editavel: boolean): Decoration[] {
  const decoracoes: Decoration[] = [];
  doc.nodesBetween(desde, ate, (node, pos) => {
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
  return decoracoes;
}

function construirDecoracoes(doc: NoProseMirror, editavel: boolean): DecorationSet {
  if (!preferenciaTraducaoEstaAtivada()) return DecorationSet.empty;
  return DecorationSet.create(doc, decorarIntervalo(doc, 0, doc.content.size, editavel));
}

// Digitar uma letra não deveria reprocessar o documento inteiro: mapeia as
// decorações que já existiam para as posições novas e recalcula só os
// parágrafos (blocos de texto) que a transação de fato tocou. Numa anotação
// longa, isso é a diferença entre o editor acompanhar a digitação e travar.
function atualizarDecoracoes(tr: Transaction, anteriores: DecorationSet, editavel: boolean): DecorationSet {
  if (!preferenciaTraducaoEstaAtivada()) return DecorationSet.empty;

  let conjunto = anteriores.map(tr.mapping, tr.doc);
  const blocosTocados = new Map<number, number>();

  tr.mapping.maps.forEach((mapa, indice) => {
    const restante = tr.mapping.slice(indice + 1);
    mapa.forEach((_antesDe, _antesAte, depoisDe, depoisAte) => {
      const desde = Math.max(0, restante.map(depoisDe, -1) - 1);
      const ate = Math.min(tr.doc.content.size, restante.map(depoisAte, 1) + 1);
      tr.doc.nodesBetween(desde, ate, (node, pos) => {
        if (node.isTextblock) {
          blocosTocados.set(pos, pos + node.nodeSize);
          return false;
        }
        return true;
      });
    });
  });

  for (const [inicio, fim] of blocosTocados) {
    conjunto = conjunto.remove(conjunto.find(inicio, fim));
    conjunto = conjunto.add(tr.doc, decorarIntervalo(tr.doc, inicio, fim, editavel));
  }
  return conjunto;
}

// Sublinha discretamente palavras em inglês OU português reconhecidas
// dentro da anotação e as marca com atributos "data-cerne-*" — o balão de
// tradução em si é tratado fora do editor, por TraducaoGlobalProvider
// (delegação de eventos no documento inteiro), para funcionar igual dentro
// e fora do Tiptap.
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
            return atualizarDecoracoes(tr, decoracoesAnteriores, editavel);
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
          // casos forçam um recálculo completo das decorações.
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
