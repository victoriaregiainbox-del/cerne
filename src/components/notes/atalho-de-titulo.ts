import { Extension } from "@tiptap/core";
import { Plugin, PluginKey } from "@tiptap/pm/state";

// Atalhos ergonômicos e compatíveis com qualquer layout de teclado (ABNT2, US, etc.):
// - Ctrl+Alt+1/2/3 ou Ctrl+Shift+1/2/3 (Windows/Linux)
// - Cmd+Alt+1/2/3 ou Cmd+Shift+1/2/3 (macOS)
// - Ctrl/Cmd+Alt+0 ou Ctrl/Cmd+Shift+0 para voltar a parágrafo
//
// No Windows com teclado brasileiro (ABNT2), Ctrl+Alt equivale à tecla AltGr,
// gerando caracteres como '¹', '²', '³'. Interceptando diretamente no
// handleKeyDown do ProseMirror e inspecionando tanto event.code quanto event.key,
// garantimos funcionamento 100% confiável independente de idioma ou layout de teclado.
export const AtalhoDeTitulo = Extension.create({
  name: "atalhoDeTitulo",

  addProseMirrorPlugins() {
    const editor = this.editor;

    return [
      new Plugin({
        key: new PluginKey("atalhoDeTituloHandler"),
        props: {
          handleKeyDown(_view, event) {
            const hasMod = event.ctrlKey || event.metaKey;
            if (!hasMod) return false;

            const hasAlt = event.altKey;
            const hasShift = event.shiftKey;
            if (!hasAlt && !hasShift) return false;

            let nivel: 1 | 2 | 3 | 0 | null = null;
            const code = event.code;
            const key = event.key;

            if (
              code === "Digit1" ||
              code === "Numpad1" ||
              key === "1" ||
              key === "¹" ||
              key === "!"
            ) {
              nivel = 1;
            } else if (
              code === "Digit2" ||
              code === "Numpad2" ||
              key === "2" ||
              key === "²" ||
              key === "@"
            ) {
              nivel = 2;
            } else if (
              code === "Digit3" ||
              code === "Numpad3" ||
              key === "3" ||
              key === "³" ||
              key === "#"
            ) {
              nivel = 3;
            } else if (
              code === "Digit0" ||
              code === "Numpad0" ||
              key === "0" ||
              key === ")"
            ) {
              nivel = 0;
            }

            if (nivel === null) return false;

            event.preventDefault();
            event.stopPropagation();

            if (nivel === 0) {
              return editor.chain().focus().setParagraph().run();
            }

            return editor.chain().focus().toggleHeading({ level: nivel }).run();
          },
        },
      }),
    ];
  },
});
