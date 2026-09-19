import { Extension } from "@tiptap/core";

// O próprio Heading do Tiptap já registra Mod-Alt-1/2/3 por padrão — mas
// "Ctrl+Alt" é literalmente a tecla AltGr na maioria dos teclados
// brasileiros/europeus (reservada para acentos e caracteres especiais), então
// o atalho simplesmente não chega ao navegador em muitos teclados reais,
// mesmo funcionando perfeitamente num teste automatizado (que despacha os
// modificadores diretamente, sem passar pela composição real do teclado).
// Ctrl+Shift+1/2/3 nunca colide com AltGr e não depende de nenhuma tecla
// morta — funciona em qualquer layout. Registrado ao lado do atalho padrão
// (não no lugar dele), então quem já usa Mod-Alt continua podendo.
export const AtalhoDeTitulo = Extension.create({
  name: "atalhoDeTitulo",

  addKeyboardShortcuts() {
    return {
      "Mod-Shift-1": () => this.editor.chain().focus().toggleHeading({ level: 1 }).run(),
      "Mod-Shift-2": () => this.editor.chain().focus().toggleHeading({ level: 2 }).run(),
      "Mod-Shift-3": () => this.editor.chain().focus().toggleHeading({ level: 3 }).run(),
    };
  },
});
