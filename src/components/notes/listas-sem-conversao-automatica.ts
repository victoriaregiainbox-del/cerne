import { BulletList, OrderedList } from "@tiptap/extension-list";

// Bug real reportado: digitar "+ " (ou "- ", "* ", "1. ") no começo de uma
// linha transformava o texto numa lista na hora, sem a pessoa pedir —
// atrapalha quem digita esses caracteres como texto puro (ex.: exercícios
// numerados "12. Pergunta..."). Essas conversões vêm das "input rules" que
// o próprio Tiptap registra em cada lista; sobrescrevê-las com uma lista
// vazia é o mecanismo oficial pra desligar só a conversão automática,
// mantendo os atalhos de teclado (Ctrl+Shift+8/7, ver atalho-de-lista.ts) e
// os botões da barra de ferramentas funcionando normalmente.
export const ListaDeMarcadores = BulletList.extend({
  addInputRules() {
    return [];
  },
});

export const ListaNumerada = OrderedList.extend({
  addInputRules() {
    return [];
  },
});
