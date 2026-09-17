import { Extension } from "@tiptap/core";

export type ModoDeCor = "fundo" | "texto";

export interface CorAplicada {
  modo: ModoDeCor;
  cor: string;
}

// Guardado fora do React de propósito: o atalho de teclado precisa funcionar
// mesmo com o popover de cores fechado, e "a última cor usada" vale para
// qualquer anotação aberta durante a mesma sessão da aba (não é um dado que
// precise sobreviver a um recarregamento de página, só uma conveniência
// enquanto se estuda e alterna entre anotações).
let ultimaCorAplicada: CorAplicada | null = null;

export function registrarUltimaCor(aplicada: CorAplicada) {
  ultimaCorAplicada = aplicada;
}

// Ctrl+Shift+H (Windows/Linux) / Cmd+Shift+H (macOS) — "Mod" do Tiptap já
// resolve essa diferença de tecla por plataforma sozinho.
export const AtalhoUltimaCor = Extension.create({
  name: "atalhoUltimaCor",

  addKeyboardShortcuts() {
    return {
      "Mod-Shift-h": () => {
        if (!ultimaCorAplicada || this.editor.state.selection.empty) return false;

        if (ultimaCorAplicada.modo === "fundo") {
          this.editor.chain().focus().setHighlight({ color: ultimaCorAplicada.cor }).run();
        } else {
          this.editor.chain().focus().setColor(ultimaCorAplicada.cor).run();
        }
        return true;
      },
    };
  },
});
