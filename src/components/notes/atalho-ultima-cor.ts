import { Extension } from "@tiptap/core";

import { hexParaRgba } from "@/lib/design/color";

const ALFA_DESTAQUE = 0.35;
const COR_PADRAO = "#a855f7";

export type ModoDeCor = "fundo" | "texto";

// Guardado fora do React de propósito: o atalho de teclado precisa funcionar
// mesmo com o popover de cores fechado, e "a última cor usada" vale para
// qualquer anotação aberta durante a mesma sessão da aba (não é um dado que
// precise sobreviver a um recarregamento de página, só uma conveniência
// enquanto se estuda e alterna entre anotações). Guarda sempre o hex "cru",
// nunca o rgba já com transparência — o hex serve tanto pra reaplicar como
// marca-texto (com a transparência de sempre) quanto, no popover, como cor de
// texto sólida. O modo (fundo ou texto) também é lembrado, para que o atalho
// repita exatamente o que foi escolhido da última vez, e não sempre marca-texto.
let ultimoHexUsado: string | null = null;
let ultimoModoUsado: ModoDeCor = "fundo";

export function registrarUltimoHex(hex: string, modo: ModoDeCor = "fundo") {
  ultimoHexUsado = hex;
  ultimoModoUsado = modo;
}

// Ctrl+Shift+H (Windows/Linux) / Cmd+Shift+H (macOS) — "Mod" do Tiptap já
// resolve essa diferença de tecla por plataforma sozinho. Comportamento
// decidido com a usuária: alterna a última cor usada (remove se já estiver
// ativa na seleção/cursor; aplica se não estiver) — como marca-texto (fundo)
// ou como cor da fonte (texto), dependendo de qual modo foi usado por último
// no seletor de cores.
export const AtalhoUltimaCor = Extension.create({
  name: "atalhoUltimaCor",

  addKeyboardShortcuts() {
    return {
      "Mod-Shift-h": () => {
        const hex = ultimoHexUsado ?? COR_PADRAO;

        if (ultimoModoUsado === "texto") {
          if (this.editor.getAttributes("textStyle").color) {
            this.editor.chain().focus().unsetColor().run();
          } else {
            this.editor.chain().focus().setColor(hex).run();
          }
          return true;
        }

        if (this.editor.isActive("highlight")) {
          this.editor.chain().focus().extendMarkRange("highlight").unsetHighlight().run();
          return true;
        }

        const rgba = hexParaRgba(hex, ALFA_DESTAQUE);
        this.editor.chain().focus().setHighlight({ color: rgba }).run();
        return true;
      },
    };
  },
});
