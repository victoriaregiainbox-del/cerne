import { Extension } from "@tiptap/core";
import { Plugin, PluginKey } from "@tiptap/pm/state";

// Atalhos ergonômicos e compatíveis com qualquer layout de teclado (ABNT2, US, macOS):
//
// 1. Lista com marcadores (Bullet list):
//    - Ctrl/Cmd + Shift + 8 (padrão Google Docs / Word, pois Shift+8 é '*')
//    - Ctrl/Cmd + Shift + 5 (padrão Notion)
//    - Ctrl/Cmd + Alt + 8 ou Ctrl/Cmd + Alt + 5 (ergonomia Windows)
//    - Numpad8 ou Numpad5
//    - Alterna: se o bloco já for lista de marcadores, volta a parágrafo normal
//
// 2. Lista numerada (Ordered list):
//    - Ctrl/Cmd + Shift + 7 (padrão Google Docs / Word)
//    - Ctrl/Cmd + Shift + 6 (padrão Notion)
//    - Ctrl/Cmd + Alt + 7 ou Ctrl/Cmd + Alt + 6 (ergonomia Windows)
//    - Numpad7 ou Numpad6
//    - Alterna: se o bloco já for lista numerada, volta a parágrafo normal
//
// Inspeciona event.code e event.key via plugin nativo do ProseMirror (handleKeyDown),
// garantindo que funcione sem qualquer colisão com atalhos nativos do navegador.
export const AtalhoDeLista = Extension.create({
  name: "atalhoDeLista",

  addProseMirrorPlugins() {
    const editor = this.editor;

    return [
      new Plugin({
        key: new PluginKey("atalhoDeListaHandler"),
        props: {
          handleKeyDown(_view, event) {
            const hasMod = event.ctrlKey || event.metaKey;
            if (!hasMod) return false;

            const hasAlt = event.altKey;
            const hasShift = event.shiftKey;
            if (!hasAlt && !hasShift) return false;

            const code = event.code;
            const key = event.key;

            const isBulletList =
              code === "Digit8" ||
              code === "Numpad8" ||
              code === "Digit5" ||
              code === "Numpad5" ||
              key === "8" ||
              key === "*" ||
              key === "5" ||
              key === "%";

            const isOrderedList =
              code === "Digit7" ||
              code === "Numpad7" ||
              code === "Digit6" ||
              code === "Numpad6" ||
              key === "7" ||
              key === "&" ||
              key === "6" ||
              key === "^" ||
              key === "¨";

            if (isBulletList) {
              event.preventDefault();
              event.stopPropagation();
              return editor.chain().focus().toggleBulletList().run();
            }

            if (isOrderedList) {
              event.preventDefault();
              event.stopPropagation();
              return editor.chain().focus().toggleOrderedList().run();
            }

            return false;
          },
        },
      }),
    ];
  },
});
