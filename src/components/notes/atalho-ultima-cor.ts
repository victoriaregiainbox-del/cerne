import { Extension } from "@tiptap/core";

import { hexParaRgba } from "@/lib/design/color";

const ALFA_DESTAQUE = 0.35;
const COR_PADRAO = "#a855f7";

// Guardado fora do React de propósito: o atalho de teclado precisa funcionar
// mesmo com o popover de cores fechado, e "a última cor usada" vale para
// qualquer anotação aberta durante a mesma sessão da aba (não é um dado que
// precise sobreviver a um recarregamento de página, só uma conveniência
// enquanto se estuda e alterna entre anotações). Guarda sempre o hex "cru",
// nunca o rgba já com transparência — o hex serve tanto pra reaplicar como
// marca-texto (com a transparência de sempre) quanto, no popover, como cor de
// texto sólida.
let ultimoHexUsado: string | null = null;

export function registrarUltimoHex(hex: string) {
  ultimoHexUsado = hex;
}

// Ctrl+Shift+H (Windows/Linux) / Cmd+Shift+H (macOS) — "Mod" do Tiptap já
// resolve essa diferença de tecla por plataforma sozinho. Comportamento
// decidido com a usuária: alterna o marca-texto (remove se já estiver ativo
// na seleção/cursor; aplica com a última cor usada se não estiver).
export const AtalhoUltimaCor = Extension.create({
  name: "atalhoUltimaCor",

  addKeyboardShortcuts() {
    return {
      "Mod-Shift-h": () => {
        if (this.editor.isActive("highlight")) {
          this.editor.chain().focus().extendMarkRange("highlight").unsetHighlight().run();
          return true;
        }

        const rgba = hexParaRgba(ultimoHexUsado ?? COR_PADRAO, ALFA_DESTAQUE);
        this.editor.chain().focus().setHighlight({ color: rgba }).run();
        return true;
      },
    };
  },
});
