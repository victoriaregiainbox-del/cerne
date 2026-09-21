"use client";

import { useEffect, useState, type ReactNode } from "react";
import { EditorContent, useEditor, type Editor, type JSONContent } from "@tiptap/react";
import { BubbleMenu } from "@tiptap/react/menus";
import StarterKit from "@tiptap/starter-kit";
import HighlightExtensao from "@tiptap/extension-highlight";
import { TextStyle as TextStyleExtensao } from "@tiptap/extension-text-style";
import { Color } from "@tiptap/extension-color";
import Underline from "@tiptap/extension-underline";
import {
  Bold as BoldIcon,
  Italic as ItalicIcon,
  Underline as UnderlineIcon,
  Strikethrough,
  Code as CodeIcon,
  RemoveFormatting,
  Heading1,
  Heading2,
  Heading3,
  List,
  ListOrdered,
  Quote,
  Code2,
  Link as LinkIcon,
  Unlink,
  ChevronRight,
  SeparatorHorizontal,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Tooltip } from "@/components/ui/tooltip";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/cn";
import { CodeMirrorBlock } from "@/components/notes/code-block-node";
import { HighlightColorPicker } from "@/components/notes/highlight-color-picker";
import { AtalhoUltimaCor } from "@/components/notes/atalho-ultima-cor";
import { AtalhoDeTitulo } from "@/components/notes/atalho-de-titulo";
import { AtalhoSeparador } from "@/components/notes/atalho-separador";
import { AtalhoDeLista } from "@/components/notes/atalho-de-lista";

export const CONTEUDO_ANOTACAO_VAZIA: JSONContent = { type: "doc", content: [{ type: "paragraph" }] };

// Bug real reportado: ao pressionar Enter num trecho com marca-texto ou cor
// de fonte ativa, o parágrafo novo "herdava" a formatação (mesmo vazio, sem
// nenhum texto marcado de verdade) — o ProseMirror carrega essas marcas
// através da quebra de bloco por padrão (`keepOnSplit: true` é o valor de
// fábrica de qualquer Mark do Tiptap). `keepOnSplit: false` é o próprio
// mecanismo oficial do Tiptap pra desligar isso por marca — nenhum atalho
// customizado nem gambiarra de transação precisa reimplementar o Enter.
const Highlight = HighlightExtensao.extend({ keepOnSplit: false });
const TextStyle = TextStyleExtensao.extend({ keepOnSplit: false });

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
  const [menuOcultoManualmente, setMenuOcultoManualmente] = useState(false);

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
      Underline,
      AtalhoUltimaCor,
      AtalhoDeTitulo,
      AtalhoSeparador,
      AtalhoDeLista,
    ],
    content: conteudoInicial ?? CONTEUDO_ANOTACAO_VAZIA,
    editable: editavel,
    immediatelyRender: false,
    editorProps: {
      attributes: {
        class: "tiptap-conteudo min-h-[220px] px-4 py-3 text-sm outline-none",
      },
      handleDOMEvents: {
        keydown: (_view, event) => {
          if (event.key === "Escape") {
            setMenuOcultoManualmente(true);
            return true;
          }
          return false;
        },
        click: (view) => {
          setMenuOcultoManualmente(false);
          setTimeout(() => {
            if (!view.isDestroyed) {
              view.dispatch(view.state.tr.setMeta("bubbleMenu", "show"));
            }
          }, 10);
          return false;
        },
      },
    },
    onSelectionUpdate: ({ editor: editorAtual }) => {
      if (!editorAtual.state.selection.empty) {
        setMenuOcultoManualmente(false);
      }
    },
    onFocus: ({ editor: editorAtual }) => {
      setMenuOcultoManualmente(false);
      setTimeout(() => {
        if (editorAtual && !editorAtual.isDestroyed) {
          editorAtual.view.dispatch(editorAtual.state.tr.setMeta("bubbleMenu", "show"));
        }
      }, 10);
    },
    onUpdate: ({ editor: editorAtual }) => {
      onMudar?.(editorAtual.getJSON());
    },
    onBlur: () => {
      setMenuOcultoManualmente(false);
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
      {editavel ? (
        <BubbleMenu
          editor={editor}
          updateDelay={0}
          appendTo={() => document.body}
          shouldShow={({ editor: editorInstancia, view }) => {
            if (!editorInstancia.isEditable) return false;
            if (editorInstancia.isActive("codeMirrorBlock")) return false;
            if (menuOcultoManualmente && view.state.selection.empty) return false;
            const popoverAtivo =
              typeof document !== "undefined" &&
              !!document.querySelector("[data-radix-popper-content-wrapper]");
            return view.hasFocus() || popoverAtivo;
          }}
          onMouseDown={(e) => {
            const tag = (e.target as HTMLElement)?.tagName;
            if (tag !== "INPUT" && tag !== "TEXTAREA") e.preventDefault();
          }}
          className="z-50 flex min-w-[220px] flex-col gap-1 rounded-xl border border-border bg-surface p-1 shadow-md"
        >
          <SeletorDeBloco editor={editor} />
          <div className="h-px bg-border" aria-hidden="true" />
          <div className="flex flex-wrap items-center gap-0.5">
            <BarraDeFormatacaoInline editor={editor} />
          </div>
        </BubbleMenu>
      ) : null}
      <EditorContent editor={editor} />
    </div>
  );
}

// Ações inline rápidas — compartilhadas entre a barra fixa no topo (só
// negrito/itálico/tachado/cor/link) e o menu flutuante sobre uma seleção
// de texto, que ganha mais opções (sublinhado, código, limpar formatação)
// pra se parecer com o menu de seleção de texto de editores como o Notion.
function BarraDeFormatacaoInline({ editor }: { editor: Editor }) {
  return (
    <>
      <BotaoFormato rotulo="Negrito" ativo={editor.isActive("bold")} aoClicar={() => editor.chain().focus().toggleBold().run()}>
        <BoldIcon className="h-4 w-4" />
      </BotaoFormato>
      <BotaoFormato rotulo="Itálico" ativo={editor.isActive("italic")} aoClicar={() => editor.chain().focus().toggleItalic().run()}>
        <ItalicIcon className="h-4 w-4" />
      </BotaoFormato>
      <BotaoFormato
        rotulo="Sublinhado"
        ativo={editor.isActive("underline")}
        aoClicar={() => editor.chain().focus().toggleUnderline().run()}
      >
        <UnderlineIcon className="h-4 w-4" />
      </BotaoFormato>
      <BotaoFormato rotulo="Tachado" ativo={editor.isActive("strike")} aoClicar={() => editor.chain().focus().toggleStrike().run()}>
        <Strikethrough className="h-4 w-4" />
      </BotaoFormato>
      <BotaoFormato rotulo="Código" ativo={editor.isActive("code")} aoClicar={() => editor.chain().focus().toggleCode().run()}>
        <CodeIcon className="h-4 w-4" />
      </BotaoFormato>
      <HighlightColorPicker
        corFundoAtual={(editor.getAttributes("highlight").color as string | undefined) ?? null}
        corTextoAtual={(editor.getAttributes("textStyle").color as string | undefined) ?? null}
        onEscolherFundo={(rgba) => editor.chain().focus().setHighlight({ color: rgba }).run()}
        onEscolherTexto={(hex) => editor.chain().focus().setColor(hex).run()}
        onLimparTudo={() => editor.chain().focus().unsetHighlight().unsetColor().run()}
      />
      <BotaoFormato
        rotulo="Lista com marcadores (Ctrl+Shift+8 ou 5)"
        ativo={editor.isActive("bulletList")}
        aoClicar={() => editor.chain().focus().toggleBulletList().run()}
      >
        <List className="h-4 w-4" />
      </BotaoFormato>
      <BotaoFormato
        rotulo="Lista numerada (Ctrl+Shift+7 ou 6)"
        ativo={editor.isActive("orderedList")}
        aoClicar={() => editor.chain().focus().toggleOrderedList().run()}
      >
        <ListOrdered className="h-4 w-4" />
      </BotaoFormato>
      <BotaoFormato
        rotulo={editor.isActive("link") ? "Remover link" : "Inserir link"}
        ativo={editor.isActive("link")}
        aoClicar={() => alternarLink(editor)}
      >
        {editor.isActive("link") ? <Unlink className="h-4 w-4" /> : <LinkIcon className="h-4 w-4" />}
      </BotaoFormato>
      <BotaoFormato
        rotulo="Limpar formatação"
        aoClicar={() => editor.chain().focus().unsetAllMarks().run()}
      >
        <RemoveFormatting className="h-4 w-4" />
      </BotaoFormato>
    </>
  );
}

const NIVEIS_DE_TITULO = [1, 2, 3] as const;
const OPCOES_DE_BLOCO: { nivel: (typeof NIVEIS_DE_TITULO)[number] | null; rotulo: string }[] = [
  { nivel: null, rotulo: "Parágrafo" },
  { nivel: 1, rotulo: "Título 1" },
  { nivel: 2, rotulo: "Título 2" },
  { nivel: 3, rotulo: "Título 3" },
];

// Indicador/seletor do tipo do bloco atual no topo do menu flutuante (ex.:
// "Título 1 ›"), do jeito que editores como o Notion mostram no menu que
// aparece ao selecionar texto — clicar abre a lista de tipos disponíveis.
function SeletorDeBloco({ editor }: { editor: Editor }) {
  const [aberto, setAberto] = useState(false);
  const nivelAtual = NIVEIS_DE_TITULO.find((nivel) => editor.isActive("heading", { level: nivel })) ?? null;
  const rotuloAtual = OPCOES_DE_BLOCO.find((opcao) => opcao.nivel === nivelAtual)?.rotulo ?? "Parágrafo";

  function aplicar(nivel: (typeof NIVEIS_DE_TITULO)[number] | null) {
    if (nivel === null) editor.chain().focus().setParagraph().run();
    else editor.chain().focus().toggleHeading({ level: nivel }).run();
    setAberto(false);
  }

  return (
    <Popover open={aberto} onOpenChange={setAberto}>
      <PopoverTrigger asChild>
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          className="flex items-center justify-between gap-1 rounded-md px-2 py-1.5 text-left text-sm font-medium text-fg hover:bg-bg-subtle"
        >
          {rotuloAtual}
          <ChevronRight className="h-3.5 w-3.5 shrink-0 text-fg-subtle" />
        </button>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-36 p-1">
        {OPCOES_DE_BLOCO.map((opcao) => (
          <button
            key={opcao.rotulo}
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            onClick={() => aplicar(opcao.nivel)}
            className={cn(
              "block w-full rounded-lg px-2 py-1.5 text-left text-sm hover:bg-bg-subtle",
              opcao.nivel === nivelAtual ? "font-medium text-primary" : "text-fg"
            )}
          >
            {opcao.rotulo}
          </button>
        ))}
      </PopoverContent>
    </Popover>
  );
}

function alternarLink(editor: Editor) {
  if (editor.isActive("link")) {
    editor.chain().focus().unsetLink().run();
    return;
  }
  const url = window.prompt("Endereço do link (https://...)");
  if (!url) return;
  editor.chain().focus().extendMarkRange("link").setLink({ href: url }).run();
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
        onMouseDown={(e) => e.preventDefault()}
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
  return (
    <div className="flex flex-wrap items-center gap-1 border-b border-border bg-bg-subtle p-1.5">
      <BotaoFormato rotulo="Negrito" ativo={editor.isActive("bold")} aoClicar={() => editor.chain().focus().toggleBold().run()}>
        <BoldIcon className="h-4 w-4" />
      </BotaoFormato>
      <BotaoFormato rotulo="Itálico" ativo={editor.isActive("italic")} aoClicar={() => editor.chain().focus().toggleItalic().run()}>
        <ItalicIcon className="h-4 w-4" />
      </BotaoFormato>
      <BotaoFormato
        rotulo="Sublinhado"
        ativo={editor.isActive("underline")}
        aoClicar={() => editor.chain().focus().toggleUnderline().run()}
      >
        <UnderlineIcon className="h-4 w-4" />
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
        rotulo="Lista com marcadores (Ctrl+Shift+8 ou 5)"
        ativo={editor.isActive("bulletList")}
        aoClicar={() => editor.chain().focus().toggleBulletList().run()}
      >
        <List className="h-4 w-4" />
      </BotaoFormato>
      <BotaoFormato
        rotulo="Lista numerada (Ctrl+Shift+7 ou 6)"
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
      <BotaoFormato
        rotulo="Separador (Ctrl+Shift+- ou ---)"
        ativo={editor.isActive("horizontalRule")}
        aoClicar={() => editor.chain().focus().setHorizontalRule().run()}
      >
        <SeparatorHorizontal className="h-4 w-4" />
      </BotaoFormato>

      <span className="mx-1 h-5 w-px shrink-0 bg-border" aria-hidden="true" />

      <BotaoFormato
        rotulo={editor.isActive("link") ? "Remover link" : "Inserir link"}
        ativo={editor.isActive("link")}
        aoClicar={() => alternarLink(editor)}
      >
        {editor.isActive("link") ? <Unlink className="h-4 w-4" /> : <LinkIcon className="h-4 w-4" />}
      </BotaoFormato>
    </div>
  );
}
