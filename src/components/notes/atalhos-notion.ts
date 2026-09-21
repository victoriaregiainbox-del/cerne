import { Extension } from "@tiptap/core";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import type { Editor } from "@tiptap/core";

export interface AtalhosNotionOptions {
  aoAlternarLink?: (editor: Editor) => void;
}

// Atalhos de teclado estilo Notion para todas as funções de texto:
// 1. Link: Ctrl/Cmd + K
// 2. Código inline: Ctrl/Cmd + E (conforme padrão Notion / imagem de referência)
// 3. Tachado: Ctrl/Cmd + Shift + S ou Ctrl/Cmd + Shift + X
// 4. Citação: Ctrl/Cmd + Shift + 4 ou Ctrl/Cmd + Shift + 9 (ou Ctrl/Cmd + Alt + 4)
// 5. Bloco de código: Ctrl/Cmd + Shift + C ou Ctrl/Cmd + Alt + C
// 6. Limpar formatação: Ctrl/Cmd + \
//
// Usamos handleKeyDown no ProseMirror inspecionando event.code e event.key para
// garantir funcionamento 100% confiável independente de layout de teclado (ABNT2, US, etc.)
// e sem colidir com atalhos nativos do sistema operacional ou do navegador (ex.: Ctrl+C de copiar
// só ativa o bloco de código se Shift ou Alt estiverem pressionados).
export const AtalhosNotion = Extension.create<AtalhosNotionOptions>({
  name: "atalhosNotion",

  addOptions() {
    return {
      aoAlternarLink: undefined,
    };
  },

  addProseMirrorPlugins() {
    const editor = this.editor;
    const options = this.options;

    return [
      new Plugin({
        key: new PluginKey("atalhosNotionHandler"),
        props: {
          handleKeyDown(_view, event) {
            const hasMod = event.ctrlKey || event.metaKey;
            if (!hasMod) return false;

            const hasAlt = event.altKey;
            const hasShift = event.shiftKey;
            const code = event.code;
            const key = event.key;

            // 1. Link: Ctrl/Cmd + K (sem Alt nem Shift)
            if (!hasAlt && !hasShift && (code === "KeyK" || key.toLowerCase() === "k")) {
              event.preventDefault();
              event.stopPropagation();
              if (options.aoAlternarLink) {
                options.aoAlternarLink(editor);
              } else if (editor.isActive("link")) {
                editor.chain().focus().unsetLink().run();
              } else if (typeof window !== "undefined") {
                const url = window.prompt("Endereço do link (https://...)");
                if (url) {
                  editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
                }
              }
              return true;
            }

            // 2. Código inline: Ctrl/Cmd + E (sem Alt nem Shift)
            if (!hasAlt && !hasShift && (code === "KeyE" || key.toLowerCase() === "e")) {
              event.preventDefault();
              event.stopPropagation();
              return editor.chain().focus().toggleCode().run();
            }

            // 3. Tachado: Ctrl/Cmd + Shift + S ou Ctrl/Cmd + Shift + X
            if (!hasAlt && hasShift && (
              code === "KeyS" || key.toLowerCase() === "s" ||
              code === "KeyX" || key.toLowerCase() === "x"
            )) {
              event.preventDefault();
              event.stopPropagation();
              return editor.chain().focus().toggleStrike().run();
            }

            // 4. Citação: Ctrl/Cmd + Shift + 4 ou Ctrl/Cmd + Shift + 9 (ou Ctrl/Cmd + Alt + 4/9)
            if ((hasShift || hasAlt) && (
              code === "Digit4" || code === "Numpad4" || key === "4" || key === "$" ||
              code === "Digit9" || code === "Numpad9" || key === "9" || key === "("
            )) {
              event.preventDefault();
              event.stopPropagation();
              return editor.chain().focus().toggleBlockquote().run();
            }

            // 5. Bloco de código (CodeMirror): Ctrl/Cmd + Shift + C ou Ctrl/Cmd + Alt + C
            // Protegido: Ctrl + C puro NUNCA cai aqui (mantém a cópia normal da área de transferência)
            if ((hasShift || hasAlt) && (
              code === "KeyC" || key.toLowerCase() === "c"
            )) {
              event.preventDefault();
              event.stopPropagation();
              return editor
                .chain()
                .focus()
                .insertContent({ type: "codeMirrorBlock", attrs: { code: "", language: "javascript" } })
                .run();
            }

            // 6. Limpar formatação: Ctrl/Cmd + \ (sem Alt nem Shift)
            if (!hasAlt && !hasShift && (
              code === "Backslash" || key === "\\" || code === "IntlBackslash"
            )) {
              event.preventDefault();
              event.stopPropagation();
              return editor.chain().focus().unsetAllMarks().run();
            }

            return false;
          },
        },
      }),
    ];
  },
});
