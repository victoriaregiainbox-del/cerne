import { Extension } from "@tiptap/core";
import { Plugin, PluginKey } from "@tiptap/pm/state";

// Atalhos para inserção de separador (horizontal rule / divisor estilo Notion):
// - Ctrl+Shift+- ou Ctrl+Alt+- (Windows/Linux)
// - Cmd+Shift+- ou Cmd+Alt+- (macOS)
// - Suporte também à tecla de subtração do teclado numérico (NumpadSubtract)
//
// Usamos handleKeyDown no ProseMirror inspecionando event.code ("Minus", "NumpadSubtract")
// e event.key ("-", "_") para garantir funcionamento confiável em qualquer layout (ABNT2, US, etc.),
// evitando colisões com o atalho nativo de zoom do navegador (que é Ctrl + - sem Shift/Alt).
export const AtalhoSeparador = Extension.create({
  name: "atalhoSeparador",

  addProseMirrorPlugins() {
    const editor = this.editor;

    return [
      new Plugin({
        key: new PluginKey("atalhoSeparadorHandler"),
        props: {
          handleKeyDown(_view, event) {
            const hasMod = event.ctrlKey || event.metaKey;
            if (!hasMod) return false;

            const hasAlt = event.altKey;
            const hasShift = event.shiftKey;
            if (!hasAlt && !hasShift) return false;

            const code = event.code;
            const key = event.key;

            const isMinus =
              code === "Minus" ||
              code === "NumpadSubtract" ||
              key === "-" ||
              key === "_";

            if (!isMinus) return false;

            event.preventDefault();
            event.stopPropagation();

            return editor.chain().focus().setHorizontalRule().run();
          },
        },
      }),
    ];
  },
});
