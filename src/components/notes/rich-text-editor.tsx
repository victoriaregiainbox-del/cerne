"use client";

import { useEffect, type ReactNode } from "react";
import { EditorContent, useEditor, type Editor, type JSONContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import Highlight from "@tiptap/extension-highlight";
import { TextStyle } from "@tiptap/extension-text-style";
import { Color } from "@tiptap/extension-color";
import {
  Bold as BoldIcon,
  Italic as ItalicIcon,
  Strikethrough,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Code2,
  Link as LinkIcon,
  Unlink,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Tooltip } from "@/components/ui/tooltip";
import { cn } from "@/lib/cn";
import { CodeMirrorBlock } from "@/components/notes/code-block-node";
import { HighlightColorPicker } from "@/components/notes/highlight-color-picker";
import { AtalhoUltimaCor } from "@/components/notes/atalho-ultima-cor";

export const CONTEUDO_ANOTACAO_VAZIA: JSONContent = { type: "doc", content: [{ type: "paragraph" }] };

interface RichTextEditorProps {
  conteudoInicial?: JSONContent | null;
  editavel?: boolean;
  onMudar?: (json: JSONContent) => void;
  onSairDoFoco?: () => void;
  className?: string;
}

// Único componente para editar OU exibir uma anotação: a mesma configuração
// de extensões do Tiptap lê e escreve o mesmo formato de JSON
// (Note.contentJson), então uma anotação somente-leitura usa este mesmo
// componente com editavel=false em vez de um renderizador em separado.
export function RichTextEditor({ conteudoInicial, editavel = true, onMudar, onSairDoFoco, className }: RichTextEditorProps) {
  const editor = useEditor({
    // O codeBlock padrão do StarterKit continua ativo (não desabilitado) só
    // para que anotações antigas que já tenham um bloco desse tipo salvo
    // continuem abrindo normalmente — o botão da barra de ferramentas, porém,
    // agora sempre insere o novo CodeMirrorBlock, com editor de verdade.
    extensions: [
      StarterKit,
      CodeMirrorBlock,
      Highlight.configure({ multicolor: true }),
      TextStyle,
      Color,
      AtalhoUltimaCor,
    ],
    content: conteudoInicial ?? CONTEUDO_ANOTACAO_VAZIA,
    editable: editavel,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: "tiptap-conteudo min-h-[220px] px-4 py-3 text-sm outline-none",
      },
    },
    onUpdate: ({ editor: editorAtual }) => {
      onMudar?.(editorAtual.getJSON());
    },
    onBlur: () => {
      onSairDoFoco?.();
    },
  });

  // Sincroniza se o conteúdo inicial chegar depois da montagem (ex.: a
  // anotação existente ainda estava carregando quando o editor montou).
  useEffect(() => {
    if (!editor || editor.isDestroyed || !conteudoInicial) return;
    const atual = JSON.stringify(editor.getJSON());
    const novo = JSON.stringify(conteudoInicial);
    if (atual !== novo) editor.commands.setContent(conteudoInicial, { emitUpdate: false });
  }, [conteudoInicial, editor]);

  if (!editor) return null;

  return (
    <div className={cn("overflow-hidden rounded-lg border border-border-strong bg-surface", className)}>
      {editavel ? <EditorToolbar editor={editor} /> : null}
      <EditorContent editor={editor} />
    </div>
  );
}

function BotaoFormato({
  ativo,
  aoClicar,
  rotulo,
  children,
}: {
  ativo?: boolean;
  aoClicar: () => void;
  rotulo: string;
  children: ReactNode;
}) {
  return (
    <Tooltip conteudo={rotulo}>
      <Button
        type="button"
        variante="fantasma"
        tamanho="sm"
        onClick={aoClicar}
        className={cn("h-8 w-8 p-0", ativo ? "bg-primary-soft-bg text-primary-soft-fg" : "")}
        aria-label={rotulo}
        aria-pressed={ativo}
      >
        {children}
      </Button>
    </Tooltip>
  );
}

function EditorToolbar({ editor }: { editor: Editor }) {
  function alternarLink() {
    if (editor.isActive("link")) {
      editor.chain().focus().unsetLink().run();
      return;
    }
    const url = window.prompt("Endereço do link (https://...)");
    if (!url) return;
    editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
  }

  return (
    <div className="flex flex-wrap items-center gap-1 border-b border-border bg-bg-subtle p-1.5">
      <BotaoFormato rotulo="Negrito" ativo={editor.isActive("bold")} aoClicar={() => editor.chain().focus().toggleBold().run()}>
        <BoldIcon className="h-4 w-4" />
      </BotaoFormato>
      <BotaoFormato rotulo="Itálico" ativo={editor.isActive("italic")} aoClicar={() => editor.chain().focus().toggleItalic().run()}>
        <ItalicIcon className="h-4 w-4" />
      </BotaoFormato>
      <BotaoFormato rotulo="Tachado" ativo={editor.isActive("strike")} aoClicar={() => editor.chain().focus().toggleStrike().run()}>
        <Strikethrough className="h-4 w-4" />
      </BotaoFormato>
      <HighlightColorPicker
        corFundoAtual={(editor.getAttributes("highlight").color as string | undefined) ?? null}
        corTextoAtual={(editor.getAttributes("textStyle").color as string | undefined) ?? null}
        onEscolherFundo={(rgba) => editor.chain().focus().setHighlight({ color: rgba }).run()}
        onEscolherTexto={(hex) => editor.chain().focus().setColor(hex).run()}
        onLimparTudo={() => editor.chain().focus().unsetHighlight().unsetColor().run()}
      />

      <span className="mx-1 h-5 w-px shrink-0 bg-border" aria-hidden="true" />

      <BotaoFormato
        rotulo="Título 1"
        ativo={editor.isActive("heading", { level: 1 })}
        aoClicar={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
      >
        <Heading1 className="h-4 w-4" />
      </BotaoFormato>
      <BotaoFormato
        rotulo="Título 2"
        ativo={editor.isActive("heading", { level: 2 })}
        aoClicar={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
      >
        <Heading2 className="h-4 w-4" />
      </BotaoFormato>
      <BotaoFormato
        rotulo="Título 3"
        ativo={editor.isActive("heading", { level: 3 })}
        aoClicar={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
      >
        <Heading3 className="h-4 w-4" />
      </BotaoFormato>

      <span className="mx-1 h-5 w-px shrink-0 bg-border" aria-hidden="true" />

      <BotaoFormato
        rotulo="Lista com marcadores"
        ativo={editor.isActive("bulletList")}
        aoClicar={() => editor.chain().focus().toggleBulletList().run()}
      >
        <List className="h-4 w-4" />
      </BotaoFormato>
      <BotaoFormato
        rotulo="Lista numerada"
        ativo={editor.isActive("orderedList")}
        aoClicar={() => editor.chain().focus().toggleOrderedList().run()}
      >
        <ListOrdered className="h-4 w-4" />
      </BotaoFormato>
      <BotaoFormato
        rotulo="Citação"
        ativo={editor.isActive("blockquote")}
        aoClicar={() => editor.chain().focus().toggleBlockquote().run()}
      >
        <Quote className="h-4 w-4" />
      </BotaoFormato>
      <BotaoFormato
        rotulo="Inserir bloco de código"
        ativo={editor.isActive("codeMirrorBlock")}
        aoClicar={() =>
          editor
            .chain()
            .focus()
            .insertContent({ type: "codeMirrorBlock", attrs: { code: "", language: "javascript" } })
            .run()
        }
      >
        <Code2 className="h-4 w-4" />
      </BotaoFormato>

      <span className="mx-1 h-5 w-px shrink-0 bg-border" aria-hidden="true" />

      <BotaoFormato
        rotulo={editor.isActive("link") ? "Remover link" : "Inserir link"}
        ativo={editor.isActive("link")}
        aoClicar={alternarLink}
      >
        {editor.isActive("link") ? <Unlink className="h-4 w-4" /> : <LinkIcon className="h-4 w-4" />}
      </BotaoFormato>
    </div>
  );
}
