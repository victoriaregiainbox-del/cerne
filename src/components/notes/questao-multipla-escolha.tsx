"use client";

import { useId, useState } from "react";
import { Node, mergeAttributes } from "@tiptap/core";
import { NodeViewContent, NodeViewWrapper, ReactNodeViewRenderer, type NodeViewProps } from "@tiptap/react";
import { CheckCircle2, Plus, RotateCcw, Trash2, X, XCircle } from "lucide-react";

import { cn } from "@/lib/cn";

export interface AtributosQuestao {
  titulo: string;
  pontos: string;
  opcoes: string[];
  // Posição da alternativa correta (gabarito), ou null se ainda não marcada.
  correta: number | null;
}

const letraDaOpcao = (indice: number) => String.fromCharCode(97 + indice);

// Campo de texto que não perde o cursor ao digitar: guarda o valor num estado
// local (atualiza na hora, no próprio evento) e só repassa para o documento
// em seguida. Se o valor vindo do documento mudar por fora (desfazer, por
// exemplo), o campo acompanha. Com `multilinha`, alternativas longas quebram
// em várias linhas em vez de ficarem cortadas.
function CampoDeTexto({
  valor,
  aoMudar,
  multilinha = false,
  className,
  placeholder,
  "aria-label": rotulo,
}: {
  valor: string;
  aoMudar: (novo: string) => void;
  multilinha?: boolean;
  className?: string;
  placeholder?: string;
  "aria-label"?: string;
}) {
  const [local, setLocal] = useState(valor);
  const [anterior, setAnterior] = useState(valor);
  if (valor !== anterior) {
    setAnterior(valor);
    setLocal(valor);
  }

  function aoDigitar(novo: string) {
    setLocal(novo);
    aoMudar(novo);
  }

  if (multilinha) {
    return (
      <textarea
        rows={1}
        value={local}
        placeholder={placeholder}
        aria-label={rotulo}
        onKeyDown={(evento) => {
          if (evento.key === "Enter") evento.preventDefault();
        }}
        onChange={(evento) => aoDigitar(evento.target.value)}
        className={cn("field-sizing-content resize-none", className)}
      />
    );
  }

  return (
    <input
      value={local}
      placeholder={placeholder}
      aria-label={rotulo}
      onChange={(evento) => aoDigitar(evento.target.value)}
      className={className}
    />
  );
}

function QuestaoView({ node, updateAttributes, editor, deleteNode }: NodeViewProps) {
  const nomeDoGrupo = useId();
  const editavel = editor.isEditable;
  const { titulo, pontos } = node.attrs as AtributosQuestao;
  const opcoes = (node.attrs.opcoes as string[]) ?? [];
  const correta = (node.attrs.correta as number | null) ?? null;
  const temGabarito = correta !== null && correta < opcoes.length;

  // Modo leitura = modo "praticar": a escolha não é salva, vale só enquanto a
  // anotação está aberta, pra poder refazer a questão quantas vezes quiser.
  const [escolhida, setEscolhida] = useState<number | null>(null);
  const respondeu = !editavel && escolhida !== null;
  const acertou = respondeu && temGabarito && escolhida === correta;

  function trocarOpcao(indice: number, texto: string) {
    updateAttributes({ opcoes: opcoes.map((atual, i) => (i === indice ? texto : atual)) });
  }

  function removerOpcao(indice: number) {
    let novaCorreta = correta;
    if (correta === indice) novaCorreta = null;
    else if (correta !== null && correta > indice) novaCorreta = correta - 1;
    updateAttributes({ opcoes: opcoes.filter((_, i) => i !== indice), correta: novaCorreta });
  }

  return (
    <NodeViewWrapper className="my-4 overflow-hidden rounded-lg border border-border-strong bg-surface" data-questao>
      <div
        contentEditable={false}
        data-questao-controles
        className="flex items-center justify-between gap-3 border-b border-border bg-bg-subtle px-4 py-2.5"
      >
        {editavel ? (
          <CampoDeTexto
            valor={titulo}
            aoMudar={(novo) => updateAttributes({ titulo: novo })}
            aria-label="Título da pergunta"
            placeholder="Pergunta"
            className="min-w-0 flex-1 bg-transparent text-base font-semibold text-primary outline-none placeholder:text-fg-subtle"
          />
        ) : (
          <span className="text-base font-semibold text-primary">{titulo}</span>
        )}
        <div className="flex shrink-0 items-center gap-2">
          {editavel ? (
            <>
              <CampoDeTexto
                valor={pontos}
                aoMudar={(novo) => updateAttributes({ pontos: novo })}
                aria-label="Pontuação"
                placeholder="1 pts"
                className="w-20 bg-transparent text-right text-sm font-semibold text-fg-muted outline-none placeholder:text-fg-subtle"
              />
              <button
                type="button"
                onClick={deleteNode}
                className="rounded p-1 text-fg-subtle hover:bg-danger-soft-bg hover:text-danger"
                aria-label="Remover esta pergunta"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </>
          ) : pontos ? (
            <span className="text-sm font-semibold text-fg-muted">{pontos}</span>
          ) : null}
        </div>
      </div>

      <div className="px-4 py-3">
        <NodeViewContent />
      </div>

      <div contentEditable={false} data-questao-controles className="border-t border-border">
        <div className="divide-y divide-border" role="radiogroup" aria-label="Alternativas">
          {opcoes.map((texto, indice) => {
            const ehGabarito = temGabarito && indice === correta;
            const estado = editavel
              ? ehGabarito
                ? "certa"
                : null
              : respondeu && temGabarito
                ? indice === correta
                  ? "certa"
                  : indice === escolhida
                    ? "errada"
                    : null
                : null;
            const marcada = editavel ? ehGabarito : escolhida === indice;
            const classeDaLinha = cn(
              "flex items-center gap-3 px-4 py-2.5 text-sm",
              estado === "certa" && "bg-success-soft-bg text-success-soft-fg",
              estado === "errada" && "bg-danger-soft-bg text-danger-soft-fg"
            );
            const radio = (
              <input
                type="radio"
                name={nomeDoGrupo}
                checked={marcada}
                onChange={() => (editavel ? updateAttributes({ correta: indice }) : setEscolhida(indice))}
                aria-label={`Alternativa ${letraDaOpcao(indice)}`}
                className="h-4 w-4 shrink-0 cursor-pointer accent-[var(--color-primary)]"
              />
            );

            return (
              <div key={indice}>
                {editavel ? (
                  <div className={classeDaLinha}>
                    {radio}
                    <span className="w-5 shrink-0 text-fg-muted">{letraDaOpcao(indice)})</span>
                    <CampoDeTexto
                      valor={texto}
                      aoMudar={(novo) => trocarOpcao(indice, novo)}
                      aria-label={`Texto da alternativa ${letraDaOpcao(indice)}`}
                      placeholder="Texto da alternativa"
                      multilinha
                      className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-fg-subtle"
                    />
                    {ehGabarito ? <span className="shrink-0 text-xs font-medium">Correta</span> : null}
                    <button
                      type="button"
                      onClick={() => removerOpcao(indice)}
                      className="rounded p-1 text-fg-subtle hover:bg-danger-soft-bg hover:text-danger"
                      aria-label={`Remover alternativa ${letraDaOpcao(indice)}`}
                    >
                      <X className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ) : (
                  <label className={cn(classeDaLinha, "cursor-pointer hover:bg-surface-hover")}>
                    {radio}
                    <span className="w-5 shrink-0 text-fg-muted">{letraDaOpcao(indice)})</span>
                    <span className="min-w-0 flex-1">{texto}</span>
                    {estado === "certa" ? <CheckCircle2 className="h-4 w-4 shrink-0" aria-label="Alternativa correta" /> : null}
                    {estado === "errada" ? <XCircle className="h-4 w-4 shrink-0" aria-label="Alternativa errada" /> : null}
                  </label>
                )}
              </div>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1.5 border-t border-border px-4 py-2.5 text-xs text-fg-muted">
          {editavel ? (
            <>
              <button
                type="button"
                onClick={() => updateAttributes({ opcoes: [...opcoes, ""] })}
                className="inline-flex items-center gap-1 font-medium hover:text-fg"
              >
                <Plus className="h-3.5 w-3.5" /> Adicionar alternativa
              </button>
              {correta !== null ? (
                <button
                  type="button"
                  onClick={() => updateAttributes({ correta: null })}
                  className="font-medium hover:text-fg"
                >
                  Limpar gabarito
                </button>
              ) : null}
              <span>
                {temGabarito
                  ? "Ao ler a anotação, esta pergunta vira exercício para você refazer."
                  : "Marque a bolinha da alternativa correta para virar exercício."}
              </span>
            </>
          ) : respondeu && temGabarito ? (
            <>
              <span className={cn("font-medium", acertou ? "text-success" : "text-danger")}>
                {acertou ? "Correta!" : `Errada — a correta é a alternativa ${letraDaOpcao(correta)}).`}
              </span>
              <button
                type="button"
                onClick={() => setEscolhida(null)}
                className="inline-flex items-center gap-1 font-medium hover:text-fg"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Refazer
              </button>
            </>
          ) : respondeu ? (
            <>
              <span>Esta pergunta ainda não tem gabarito — edite a anotação e marque a alternativa correta.</span>
              <button
                type="button"
                onClick={() => setEscolhida(null)}
                className="inline-flex items-center gap-1 font-medium hover:text-fg"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Refazer
              </button>
            </>
          ) : (
            <span>{temGabarito ? "Escolha uma alternativa para conferir." : "Escolha uma alternativa."}</span>
          )}
        </div>
      </div>
    </NodeViewWrapper>
  );
}

// Pergunta de múltipla escolha dentro da anotação: cabeçalho (título e
// pontos), enunciado em texto rico (aceita parágrafos, código etc.) e uma
// lista de alternativas com bolinhas. Na edição, a bolinha marcada é o
// gabarito; na leitura, as bolinhas servem para praticar a questão.
export const QuestaoMultiplaEscolha = Node.create({
  name: "questaoMultiplaEscolha",
  group: "block",
  content: "block+",
  defining: true,
  isolating: true,

  addAttributes() {
    return {
      titulo: {
        default: "Pergunta",
        parseHTML: (elemento) => elemento.getAttribute("data-titulo") ?? "Pergunta",
        renderHTML: (atributos) => ({ "data-titulo": atributos.titulo }),
      },
      pontos: {
        default: "",
        parseHTML: (elemento) => elemento.getAttribute("data-pontos") ?? "",
        renderHTML: (atributos) => ({ "data-pontos": atributos.pontos }),
      },
      opcoes: {
        default: ["", "", "", ""],
        parseHTML: (elemento) => {
          try {
            const valor = JSON.parse(elemento.getAttribute("data-opcoes") ?? "[]");
            return Array.isArray(valor) ? valor.map(String) : [];
          } catch {
            return [];
          }
        },
        renderHTML: (atributos) => ({ "data-opcoes": JSON.stringify(atributos.opcoes) }),
      },
      correta: {
        default: null,
        parseHTML: (elemento) => {
          const valor = elemento.getAttribute("data-correta");
          return valor === null || valor === "" ? null : Number(valor);
        },
        renderHTML: (atributos) => (atributos.correta === null ? {} : { "data-correta": String(atributos.correta) }),
      },
    };
  },

  parseHTML() {
    return [{ tag: 'div[data-type="questao-multipla-escolha"]' }];
  },

  renderHTML({ HTMLAttributes }) {
    return ["div", mergeAttributes(HTMLAttributes, { "data-type": "questao-multipla-escolha" }), 0];
  },

  addNodeView() {
    // Eventos vindos dos campos e botões do próprio bloco (digitar numa
    // alternativa, marcar a bolinha) ficam com o bloco; só o enunciado, que é
    // texto do documento, continua sendo tratado pelo editor.
    return ReactNodeViewRenderer(QuestaoView, {
      stopEvent: ({ event }) => {
        const alvo = event.target as HTMLElement | null;
        return Boolean(alvo?.closest?.("[data-questao-controles]"));
      },
    });
  },
});
