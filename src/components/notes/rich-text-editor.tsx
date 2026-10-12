"use client";

import { memo, useEffect, useRef, useState, type ReactNode } from "react";
import { EditorContent, useEditor, type Editor, type JSONContent } from "@tiptap/react";
import { BubbleMenu } from "@tiptap/react/menus";
import StarterKit from "@tiptap/starter-kit";
import HighlightExtensao from "@tiptap/extension-highlight";
import { TextStyle as TextStyleExtensao } from "@tiptap/extension-text-style";
import { Color } from "@tiptap/extension-color";
import {
  Bold as BoldIcon,
  Italic as ItalicIcon,
  Underline as UnderlineIcon,
  Strikethrough,
  Code as CodeIcon,
  RemoveFormatting,
  Languages,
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
  ListChecks,
  Type,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Tooltip } from "@/components/ui/tooltip";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/cn";
import { CodeMirrorBlock } from "@/components/notes/code-block-node";
import { QuestaoMultiplaEscolha } from "@/components/notes/questao-multipla-escolha";
import { ColarQuestao } from "@/components/notes/colar-questao";
import { HighlightColorPicker } from "@/components/notes/highlight-color-picker";
import { AtalhoUltimaCor } from "@/components/notes/atalho-ultima-cor";
import { AtalhoDeTitulo } from "@/components/notes/atalho-de-titulo";
import { AtalhoSeparador } from "@/components/notes/atalho-separador";
import { AtalhoDeLista } from "@/components/notes/atalho-de-lista";
import { AtalhosNotion } from "@/components/notes/atalhos-notion";
import { TraducaoAoPassarMouse } from "@/components/notes/traducao-ao-passar-mouse";
import { ListaDeMarcadores, ListaNumerada } from "@/components/notes/listas-sem-conversao-automatica";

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
// Memoizado: o formulário pai re-renderiza a cada mudança de status do
// autosave (salvando/salvo), e o editor não tem nada a refazer nesses casos.
export const RichTextEditor = memo(function RichTextEditor({
  conteudoInicial,
  editavel = true,
  onMudar,
  onSairDoFoco,
  className,
}: RichTextEditorProps) {
  const [menuOcultoManualmente, setMenuOcultoManualmente] = useState(false);
  const [menuForcadoPorAtalho, setMenuForcadoPorAtalho] = useState(false);
  const [colorPickerAberto, setColorPickerAberto] = useState(false);
  const ultimoEmitidoRef = useRef<JSONContent | null>(null);

  const editor = useEditor({
    // O codeBlock padrão do StarterKit continua ativo (não desabilitado) só
    // para que anotações antigas que já tenham um bloco desse tipo salvo
    // continuem abrindo normalmente — o botão da barra de ferramentas, porém,
    // agora sempre insere o novo CodeMirrorBlock, com editor de verdade.
    extensions: [
      // As listas saem do StarterKit só para trocá-las por versões sem
      // conversão automática de "+ ", "- ", "* " e "1. " (ver
      // listas-sem-conversao-automatica.ts).
      StarterKit.configure({ bulletList: false, orderedList: false }),
      ListaDeMarcadores,
      ListaNumerada,
      CodeMirrorBlock,
      QuestaoMultiplaEscolha,
      ColarQuestao,
      Highlight.configure({ multicolor: true }),
      TextStyle,
      Color,
      AtalhoUltimaCor,
      AtalhoDeTitulo,
      AtalhoSeparador,
      AtalhoDeLista,
      TraducaoAoPassarMouse.configure({ editavel }),
      AtalhosNotion.configure({
        aoAlternarLink: alternarLink,
        aoAbrirColorPicker: () => {
          setMenuOcultoManualmente(false);
          setMenuForcadoPorAtalho(true);
          setColorPickerAberto(true);
        },
        aoChamarMenuFlutuante: () => {
          setMenuOcultoManualmente(false);
          setMenuForcadoPorAtalho((v) => !v);
        },
      }),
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
            setMenuForcadoPorAtalho(false);
            setColorPickerAberto(false);
            return true;
          }
          return false;
        },
        click: () => {
          // Se o usuário clicar sem selecionar nenhum texto, fecha o menu forçado
          setMenuOcultoManualmente(false);
          setMenuForcadoPorAtalho(false);
          return false;
        },
      },
    },
    onSelectionUpdate: ({ editor: editorAtual }) => {
      if (!editorAtual.state.selection.empty) {
        setMenuOcultoManualmente(false);
      } else {
        // Ao desmarcar texto sem seletor de cor ativo, reseta o estado de atalho
        if (!colorPickerAberto) {
          setMenuForcadoPorAtalho(false);
        }
      }
    },
    onFocus: () => {
      setMenuOcultoManualmente(false);
    },
    onUpdate: ({ editor: editorAtual }) => {
      const json = editorAtual.getJSON();
      ultimoEmitidoRef.current = json;
      onMudar?.(json);
    },
    onBlur: () => {
      setMenuOcultoManualmente(false);
      setMenuForcadoPorAtalho(false);
      onSairDoFoco?.();
    },
  });

  // Atualiza a posição do bubble menu imediatamente ao acionar atalho de menu ou paleta
  useEffect(() => {
    if (!editor || editor.isDestroyed) return;
    if (menuForcadoPorAtalho || colorPickerAberto) {
      editor.view.dispatch(editor.state.tr.setMeta("bubbleMenu", "show"));
    }
  }, [menuForcadoPorAtalho, colorPickerAberto, editor]);

  // Listener global para eventos do portal (ex: menus acionados via atalhos do sistema)
  useEffect(() => {
    function tratarAbrirColorPicker() {
      setMenuOcultoManualmente(false);
      setMenuForcadoPorAtalho(true);
      setColorPickerAberto(true);
    }
    function tratarAbrirMenu() {
      setMenuOcultoManualmente(false);
      setMenuForcadoPorAtalho((v) => !v);
    }
    window.addEventListener("cerne:abrir-color-picker", tratarAbrirColorPicker);
    window.addEventListener("cerne:abrir-menu-flutuante", tratarAbrirMenu);
    return () => {
      window.removeEventListener("cerne:abrir-color-picker", tratarAbrirColorPicker);
      window.removeEventListener("cerne:abrir-menu-flutuante", tratarAbrirMenu);
    };
  }, []);

  // Sincroniza se o conteúdo inicial chegar depois da montagem (ex.: a
  // anotação existente ainda estava carregando quando o editor montou).
  useEffect(() => {
    if (!editor || editor.isDestroyed || !conteudoInicial) return;
    // O pai devolve o mesmo objeto que o próprio editor acabou de emitir em
    // onUpdate — nada a sincronizar, e pular aqui evita serializar o
    // documento inteiro (duas vezes) a cada tecla digitada.
    if (conteudoInicial === ultimoEmitidoRef.current) return;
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
            if (menuOcultoManualmente) return false;

            const temSelecao = !view.state.selection.empty;
            const popoverAtivo =
              colorPickerAberto ||
              (typeof document !== "undefined" &&
                !!document.querySelector("[data-radix-popper-content-wrapper]"));

            // Exibe estritamente quando há texto selecionado, atalho pressionado ou popover aberto
            return temSelecao || menuForcadoPorAtalho || popoverAtivo;
          }}
          onMouseDown={(e) => {
            const tag = (e.target as HTMLElement)?.tagName;
            if (tag !== "INPUT" && tag !== "TEXTAREA") e.preventDefault();
          }}
          className="z-50 flex w-[240px] flex-col gap-1 rounded-xl border border-border bg-surface p-1.5 shadow-xl"
        >
          <SeletorDeBloco editor={editor} />
          <div className="h-px bg-border" aria-hidden="true" />
          <BarraDeFormatacaoFlutuante
            editor={editor}
            colorPickerAberto={colorPickerAberto}
            onColorPickerOpenChange={(aberto) => {
              setColorPickerAberto(aberto);
              if (!aberto && editor.state.selection.empty) {
                setMenuForcadoPorAtalho(false);
              }
            }}
          />
        </BubbleMenu>
      ) : null}
      <EditorContent editor={editor} />
    </div>
  );
});

// Menu flutuante compacto estilo Notion (Print 2):
// Card de ~240px com seletor de bloco no topo e grid compacto de botões em 3 linhas
function BarraDeFormatacaoFlutuante({
  editor,
  colorPickerAberto,
  onColorPickerOpenChange,
}: {
  editor: Editor;
  colorPickerAberto?: boolean;
  onColorPickerOpenChange?: (aberto: boolean) => void;
}) {
  return (
    <div className="grid grid-cols-5 gap-1">
      {/* Linha 1: Cores e formatação básica de texto */}
      <HighlightColorPicker
        corFundoAtual={(editor.getAttributes("highlight").color as string | undefined) ?? null}
        corTextoAtual={(editor.getAttributes("textStyle").color as string | undefined) ?? null}
        onEscolherFundo={(rgba) => editor.chain().focus().setHighlight({ color: rgba }).run()}
        onEscolherTexto={(hex) => editor.chain().focus().setColor(hex).run()}
        onLimparTudo={() => editor.chain().focus().unsetHighlight().unsetColor().run()}
        aberto={colorPickerAberto}
        onOpenChange={onColorPickerOpenChange}
        classNameTrigger="w-full"
      />
      <BotaoFormato
        rotulo="Negrito (Ctrl+B)"
        ativo={editor.isActive("bold")}
        aoClicar={() => editor.chain().focus().toggleBold().run()}
        className="w-full"
      >
        <BoldIcon className="h-4 w-4" />
      </BotaoFormato>
      <BotaoFormato
        rotulo="Itálico (Ctrl+I)"
        ativo={editor.isActive("italic")}
        aoClicar={() => editor.chain().focus().toggleItalic().run()}
        className="w-full"
      >
        <ItalicIcon className="h-4 w-4" />
      </BotaoFormato>
      <BotaoFormato
        rotulo="Sublinhado (Ctrl+U)"
        ativo={editor.isActive("underline")}
        aoClicar={() => editor.chain().focus().toggleUnderline().run()}
        className="w-full"
      >
        <UnderlineIcon className="h-4 w-4" />
      </BotaoFormato>
      <BotaoFormato
        rotulo="Limpar formatação (Ctrl+\)"
        aoClicar={() => editor.chain().focus().unsetAllMarks().run()}
        className="w-full"
      >
        <RemoveFormatting className="h-4 w-4" />
      </BotaoFormato>

      {/* Linha 2: Links e elementos inline / blocos */}
      <BotaoFormato
        rotulo={editor.isActive("link") ? "Remover link (Ctrl+K)" : "Inserir link (Ctrl+K)"}
        ativo={editor.isActive("link")}
        aoClicar={() => alternarLink(editor)}
        className="w-full"
      >
        {editor.isActive("link") ? <Unlink className="h-4 w-4" /> : <LinkIcon className="h-4 w-4" />}
      </BotaoFormato>
      <BotaoFormato
        rotulo="Tachado (Ctrl+Shift+S)"
        ativo={editor.isActive("strike")}
        aoClicar={() => editor.chain().focus().toggleStrike().run()}
        className="w-full"
      >
        <Strikethrough className="h-4 w-4" />
      </BotaoFormato>
      <BotaoFormato
        rotulo="Código inline (Ctrl+E)"
        ativo={editor.isActive("code")}
        aoClicar={() => editor.chain().focus().toggleCode().run()}
        className="w-full"
      >
        <CodeIcon className="h-4 w-4" />
      </BotaoFormato>
      <BotaoFormato
        rotulo="Citação (Ctrl+Shift+4 ou >)"
        ativo={editor.isActive("blockquote")}
        aoClicar={() => editor.chain().focus().toggleBlockquote().run()}
        className="w-full"
      >
        <Quote className="h-4 w-4" />
      </BotaoFormato>
      <BotaoFormato
        rotulo="Bloco de código (Ctrl+Shift+C ou ```)"
        ativo={editor.isActive("codeMirrorBlock")}
        aoClicar={() =>
          editor
            .chain()
            .focus()
            .insertContent({ type: "codeMirrorBlock", attrs: { code: "", language: "javascript" } })
            .run()
        }
        className="w-full"
      >
        <Code2 className="h-4 w-4" />
      </BotaoFormato>

      {/* Linha 3: Listas, Separador e Títulos rápidos */}
      <BotaoFormato
        rotulo="Lista com marcadores (Ctrl+Shift+8 ou 5)"
        ativo={editor.isActive("bulletList")}
        aoClicar={() => editor.chain().focus().toggleBulletList().run()}
        className="w-full"
      >
        <List className="h-4 w-4" />
      </BotaoFormato>
      <BotaoFormato
        rotulo="Lista numerada (Ctrl+Shift+7 ou 6)"
        ativo={editor.isActive("orderedList")}
        aoClicar={() => editor.chain().focus().toggleOrderedList().run()}
        className="w-full"
      >
        <ListOrdered className="h-4 w-4" />
      </BotaoFormato>
      <BotaoFormato
        rotulo="Separador (Ctrl+Shift+- ou ---)"
        ativo={editor.isActive("horizontalRule")}
        aoClicar={() => editor.chain().focus().setHorizontalRule().run()}
        className="w-full"
      >
        <SeparatorHorizontal className="h-4 w-4" />
      </BotaoFormato>
      <BotaoFormato
        rotulo="Título 1 (Ctrl+Alt+1 ou Ctrl+Shift+1)"
        ativo={editor.isActive("heading", { level: 1 })}
        aoClicar={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
        className="w-full"
      >
        <Heading1 className="h-4 w-4" />
      </BotaoFormato>
      <BotaoFormato
        rotulo="Título 2 (Ctrl+Alt+2 ou Ctrl+Shift+2)"
        ativo={editor.isActive("heading", { level: 2 })}
        aoClicar={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
        className="w-full"
      >
        <Heading2 className="h-4 w-4" />
      </BotaoFormato>
      <BotaoFormato rotulo="Traduzir seleção" aoClicar={() => traduzirSelecao(editor)} className="w-full">
        <Languages className="h-4 w-4" />
      </BotaoFormato>
    </div>
  );
}

// Dispara o balão de tradução (TraducaoGlobalProvider, montado em
// layout.tsx) para o texto atualmente selecionado no editor — via evento
// customizado porque o provedor mora em outro ponto da árvore de
// componentes, mesmo padrão já usado para os atalhos de cor/menu flutuante.
function traduzirSelecao(editor: Editor) {
  const { from, to } = editor.state.selection;
  if (from === to) return;
  const texto = editor.state.doc.textBetween(from, to, " ").trim();
  if (!texto) return;

  const selecaoDom = window.getSelection();
  let rect: DOMRect;
  if (selecaoDom && selecaoDom.rangeCount > 0 && !selecaoDom.isCollapsed) {
    rect = selecaoDom.getRangeAt(0).getBoundingClientRect();
  } else {
    const coordenadas = editor.view.coordsAtPos(from);
    rect = new DOMRect(coordenadas.left, coordenadas.top, coordenadas.right - coordenadas.left, coordenadas.bottom - coordenadas.top);
  }

  window.dispatchEvent(new CustomEvent("cerne:traduzir-selecao", { detail: { texto, rect } }));
}

// Barra de formatação fixa no topo do editor
function BarraDeFormatacaoFixa({ editor }: { editor: Editor }) {
  return (
    <>
      <BotaoFormato
        rotulo="Negrito (Ctrl+B)"
        ativo={editor.isActive("bold")}
        aoClicar={() => editor.chain().focus().toggleBold().run()}
      >
        <BoldIcon className="h-4 w-4" />
      </BotaoFormato>
      <BotaoFormato
        rotulo="Itálico (Ctrl+I)"
        ativo={editor.isActive("italic")}
        aoClicar={() => editor.chain().focus().toggleItalic().run()}
      >
        <ItalicIcon className="h-4 w-4" />
      </BotaoFormato>
      <BotaoFormato
        rotulo="Sublinhado (Ctrl+U)"
        ativo={editor.isActive("underline")}
        aoClicar={() => editor.chain().focus().toggleUnderline().run()}
      >
        <UnderlineIcon className="h-4 w-4" />
      </BotaoFormato>
      <BotaoFormato
        rotulo="Tachado (Ctrl+Shift+S)"
        ativo={editor.isActive("strike")}
        aoClicar={() => editor.chain().focus().toggleStrike().run()}
      >
        <Strikethrough className="h-4 w-4" />
      </BotaoFormato>
      <BotaoFormato
        rotulo="Código inline (Ctrl+E)"
        ativo={editor.isActive("code")}
        aoClicar={() => editor.chain().focus().toggleCode().run()}
      >
        <CodeIcon className="h-4 w-4" />
      </BotaoFormato>
      <HighlightColorPicker
        corFundoAtual={(editor.getAttributes("highlight").color as string | undefined) ?? null}
        corTextoAtual={(editor.getAttributes("textStyle").color as string | undefined) ?? null}
        onEscolherFundo={(rgba) => editor.chain().focus().setHighlight({ color: rgba }).run()}
        onEscolherTexto={(hex) => editor.chain().focus().setColor(hex).run()}
        onLimparTudo={() => editor.chain().focus().unsetHighlight().unsetColor().run()}
      />

      <span className="mx-0.5 h-4 w-px shrink-0 bg-border" aria-hidden="true" />

      <BotaoFormato
        rotulo="Título 1 (Ctrl+Alt+1 ou Ctrl+Shift+1)"
        ativo={editor.isActive("heading", { level: 1 })}
        aoClicar={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
      >
        <Heading1 className="h-4 w-4" />
      </BotaoFormato>
      <BotaoFormato
        rotulo="Título 2 (Ctrl+Alt+2 ou Ctrl+Shift+2)"
        ativo={editor.isActive("heading", { level: 2 })}
        aoClicar={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
      >
        <Heading2 className="h-4 w-4" />
      </BotaoFormato>
      <BotaoFormato
        rotulo="Título 3 (Ctrl+Alt+3 ou Ctrl+Shift+3)"
        ativo={editor.isActive("heading", { level: 3 })}
        aoClicar={() => editor.chain().focus().toggleHeading({ level: 3 }).run()}
      >
        <Heading3 className="h-4 w-4" />
      </BotaoFormato>

      <span className="mx-0.5 h-4 w-px shrink-0 bg-border" aria-hidden="true" />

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
        rotulo="Citação (Ctrl+Shift+4 ou >)"
        ativo={editor.isActive("blockquote")}
        aoClicar={() => editor.chain().focus().toggleBlockquote().run()}
      >
        <Quote className="h-4 w-4" />
      </BotaoFormato>
      <BotaoFormato
        rotulo="Bloco de código (Ctrl+Shift+C ou ```)"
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
      <BotaoFormato
        rotulo="Pergunta de múltipla escolha (ou cole uma pergunta copiada do curso)"
        ativo={editor.isActive("questaoMultiplaEscolha")}
        aoClicar={() =>
          editor
            .chain()
            .focus()
            .insertContent({
              type: "questaoMultiplaEscolha",
              attrs: { titulo: "Pergunta", pontos: "", opcoes: ["", "", "", ""], correta: null },
              content: [{ type: "paragraph" }],
            })
            .run()
        }
      >
        <ListChecks className="h-4 w-4" />
      </BotaoFormato>

      <span className="mx-0.5 h-4 w-px shrink-0 bg-border" aria-hidden="true" />

      <BotaoFormato
        rotulo={editor.isActive("link") ? "Remover link (Ctrl+K)" : "Inserir link (Ctrl+K)"}
        ativo={editor.isActive("link")}
        aoClicar={() => alternarLink(editor)}
      >
        {editor.isActive("link") ? <Unlink className="h-4 w-4" /> : <LinkIcon className="h-4 w-4" />}
      </BotaoFormato>
      <BotaoFormato
        rotulo="Limpar formatação (Ctrl+\)"
        aoClicar={() => editor.chain().focus().unsetAllMarks().run()}
      >
        <RemoveFormatting className="h-4 w-4" />
      </BotaoFormato>
    </>
  );
}

const ITENS_DE_BLOCO = [
  {
    tipo: "paragraph",
    rotulo: "Texto normal",
    atalho: "Ctrl+Alt+0",
    icone: Type,
    ativo: (editor: Editor) =>
      !editor.isActive("heading") &&
      !editor.isActive("bulletList") &&
      !editor.isActive("orderedList") &&
      !editor.isActive("blockquote") &&
      !editor.isActive("codeMirrorBlock"),
    aplicar: (editor: Editor) => editor.chain().focus().setParagraph().run(),
  },
  {
    tipo: "heading-1",
    rotulo: "Título 1",
    atalho: "Ctrl+Alt+1",
    icone: Heading1,
    ativo: (editor: Editor) => editor.isActive("heading", { level: 1 }),
    aplicar: (editor: Editor) => editor.chain().focus().toggleHeading({ level: 1 }).run(),
  },
  {
    tipo: "heading-2",
    rotulo: "Título 2",
    atalho: "Ctrl+Alt+2",
    icone: Heading2,
    ativo: (editor: Editor) => editor.isActive("heading", { level: 2 }),
    aplicar: (editor: Editor) => editor.chain().focus().toggleHeading({ level: 2 }).run(),
  },
  {
    tipo: "heading-3",
    rotulo: "Título 3",
    atalho: "Ctrl+Alt+3",
    icone: Heading3,
    ativo: (editor: Editor) => editor.isActive("heading", { level: 3 }),
    aplicar: (editor: Editor) => editor.chain().focus().toggleHeading({ level: 3 }).run(),
  },
  {
    tipo: "bulletList",
    rotulo: "Lista com marcadores",
    atalho: "Ctrl+Shift+8",
    icone: List,
    ativo: (editor: Editor) => editor.isActive("bulletList"),
    aplicar: (editor: Editor) => editor.chain().focus().toggleBulletList().run(),
  },
  {
    tipo: "orderedList",
    rotulo: "Lista numerada",
    atalho: "Ctrl+Shift+7",
    icone: ListOrdered,
    ativo: (editor: Editor) => editor.isActive("orderedList"),
    aplicar: (editor: Editor) => editor.chain().focus().toggleOrderedList().run(),
  },
  {
    tipo: "blockquote",
    rotulo: "Citação",
    atalho: "Ctrl+Shift+4",
    icone: Quote,
    ativo: (editor: Editor) => editor.isActive("blockquote"),
    aplicar: (editor: Editor) => editor.chain().focus().toggleBlockquote().run(),
  },
  {
    tipo: "codeMirrorBlock",
    rotulo: "Bloco de código",
    atalho: "Ctrl+Shift+C",
    icone: Code2,
    ativo: (editor: Editor) => editor.isActive("codeMirrorBlock"),
    aplicar: (editor: Editor) =>
      editor
        .chain()
        .focus()
        .insertContent({ type: "codeMirrorBlock", attrs: { code: "", language: "javascript" } })
        .run(),
  },
];

// Indicador/seletor do tipo do bloco atual no topo do menu flutuante (ex.:
// "Texto normal ›" ou "Título 1 ›"), estilizado exatamente como o Notion
function SeletorDeBloco({ editor }: { editor: Editor }) {
  const [aberto, setAberto] = useState(false);
  const itemAtual = ITENS_DE_BLOCO.find((item) => item.ativo(editor)) ?? ITENS_DE_BLOCO[0];
  const IconeAtual = itemAtual.icone;

  return (
    <Popover open={aberto} onOpenChange={setAberto}>
      <Tooltip conteudo="Transformar bloco (Ctrl+Alt+0/1/2/3...)">
        <PopoverTrigger asChild>
          <button
            type="button"
            onMouseDown={(e) => e.preventDefault()}
            className="flex w-full items-center justify-between gap-1.5 rounded-lg px-2 py-1.5 text-left text-xs font-medium text-fg hover:bg-bg-subtle transition-colors"
          >
            <div className="flex items-center gap-2 truncate">
              <IconeAtual className="h-3.5 w-3.5 shrink-0 text-fg-subtle" />
              <span className="truncate">{itemAtual.rotulo}</span>
            </div>
            <ChevronRight className="h-3.5 w-3.5 shrink-0 text-fg-subtle" />
          </button>
        </PopoverTrigger>
      </Tooltip>
      <PopoverContent align="start" className="w-56 p-1">
        <div className="px-2 py-1 text-[10px] font-semibold uppercase tracking-wider text-fg-subtle">
          Transformar em
        </div>
        {ITENS_DE_BLOCO.map((item) => {
          const Icone = item.icone;
          const ativo = item.ativo(editor);
          return (
            <button
              key={item.tipo}
              type="button"
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => {
                item.aplicar(editor);
                setAberto(false);
              }}
              className={cn(
                "flex w-full items-center justify-between gap-2 rounded-md px-2 py-1.5 text-left text-xs transition-colors hover:bg-bg-subtle",
                ativo ? "bg-primary-soft-bg font-medium text-primary" : "text-fg"
              )}
            >
              <div className="flex items-center gap-2 truncate">
                <Icone className="h-3.5 w-3.5 shrink-0 text-fg-subtle" />
                <span className="truncate">{item.rotulo}</span>
              </div>
              <span className="shrink-0 text-[10px] text-fg-subtle">{item.atalho}</span>
            </button>
          );
        })}
      </PopoverContent>
    </Popover>
  );
}

export function alternarLink(editor: Editor) {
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
  className,
}: {
  ativo?: boolean;
  aoClicar: () => void;
  rotulo: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <Tooltip conteudo={rotulo}>
      <Button
        type="button"
        variante="fantasma"
        tamanho="sm"
        onMouseDown={(e) => e.preventDefault()}
        onClick={aoClicar}
        className={cn("h-9 w-9 p-0 sm:h-8 sm:w-8", ativo ? "bg-primary-soft-bg text-primary-soft-fg" : "", className)}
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
      <BarraDeFormatacaoFixa editor={editor} />
    </div>
  );
}
