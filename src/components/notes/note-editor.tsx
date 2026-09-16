"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Pencil, Save, Trash2, X } from "lucide-react";
import type { JSONContent } from "@tiptap/react";

import { Button } from "@/components/ui/button";
import { Input, Label, ErrorText, HelperText } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { RichTextEditor, CONTEUDO_ANOTACAO_VAZIA } from "@/components/notes/rich-text-editor";
import { atualizarAnotacaoAction, criarAnotacaoAction, removerAnotacaoAction } from "@/lib/notes/actions";
import type { listarTrilhasParaVinculo, obterAnotacao } from "@/lib/notes/service";

type Anotacao = Awaited<ReturnType<typeof obterAnotacao>>;
type Trilha = Awaited<ReturnType<typeof listarTrilhasParaVinculo>>[number];

interface NoteEditorProps {
  anotacaoInicial?: Anotacao;
  trilhas: Trilha[];
  topicIdInicial?: string;
}

// Um único componente cobre a criação, a visualização e a edição de uma
// anotação: a visualização usa o mesmo RichTextEditor em modo não-editável
// (editavel=false), lendo o mesmo JSON que a edição escreve — evita um
// segundo renderizador só para o modo leitura.
export function NoteEditor({ anotacaoInicial, trilhas, topicIdInicial }: NoteEditorProps) {
  const router = useRouter();
  const ehNova = !anotacaoInicial;
  const [editando, setEditando] = useState(ehNova);
  const [salvando, iniciarSalvar] = useTransition();
  const [erro, setErro] = useState<string | null>(null);

  const [titulo, setTitulo] = useState(anotacaoInicial?.title ?? "");
  const [conteudo, setConteudo] = useState<JSONContent>(
    (anotacaoInicial?.contentJson as JSONContent | undefined) ?? CONTEUDO_ANOTACAO_VAZIA
  );
  const [tagsTexto, setTagsTexto] = useState((anotacaoInicial?.tags ?? []).join(", "));
  const [topicId, setTopicId] = useState<string>(anotacaoInicial?.topicId ?? topicIdInicial ?? "");

  const topicosDisponiveis = useMemo(
    () =>
      trilhas.map((trilha) => ({
        trilha,
        topicos: trilha.axes.flatMap((eixo) =>
          eixo.modules.flatMap((modulo) =>
            modulo.topics.map((topico) => ({
              id: topico.id,
              rotulo: `${eixo.title} › ${modulo.title} › ${topico.title}`,
            }))
          )
        ),
      })),
    [trilhas]
  );

  const rotuloTopicoAtual = anotacaoInicial?.topic
    ? `${anotacaoInicial.topic.module.title} › ${anotacaoInicial.topic.title}`
    : null;

  function validarESalvar() {
    if (!titulo.trim()) {
      setErro("Dê um título para a anotação.");
      return;
    }
    setErro(null);
    const tags = Array.from(
      new Set(
        tagsTexto
          .split(",")
          .map((tag) => tag.trim())
          .filter(Boolean)
      )
    );

    // Reconstrói o JSON do editor como um objeto realmente puro logo antes de
    // cruzar a fronteira da Server Action: um bloco de código inserido via
    // insertContent() (o novo CodeMirrorBlock) faz o Next travar com "Cannot
    // access toStringTag on the server... temporary client reference" mesmo
    // com um payload que já é JSON válido — Prisma aceita o mesmo objeto sem
    // problema quando chamado direto, então o problema é só na travessia
    // cliente→Server Action, não no formato dos dados. Um round-trip por
    // JSON garante um grafo de objetos 100% novo, sem qualquer referência
    // que o React possa tentar tratar como "temporary reference".
    const conteudoPuro = JSON.parse(JSON.stringify(conteudo)) as JSONContent;

    iniciarSalvar(async () => {
      try {
        if (ehNova) {
          const criada = await criarAnotacaoAction({
            titulo: titulo.trim(),
            conteudo: conteudoPuro,
            topicId: topicId || undefined,
            tags,
          });
          router.push(`/anotacoes/${criada.id}`);
        } else {
          await atualizarAnotacaoAction(anotacaoInicial!.id, {
            titulo: titulo.trim(),
            conteudo: conteudoPuro,
            topicId: topicId || null,
            tags,
          });
          setEditando(false);
          router.refresh();
        }
      } catch (erroSalvar) {
        setErro(erroSalvar instanceof Error ? erroSalvar.message : "Não foi possível salvar a anotação.");
      }
    });
  }

  function cancelar() {
    if (ehNova) {
      router.push("/anotacoes");
      return;
    }
    setTitulo(anotacaoInicial!.title);
    setConteudo(anotacaoInicial!.contentJson as JSONContent);
    setTagsTexto((anotacaoInicial!.tags ?? []).join(", "));
    setTopicId(anotacaoInicial!.topicId ?? "");
    setErro(null);
    setEditando(false);
  }

  async function excluir() {
    if (!anotacaoInicial) return;
    if (!window.confirm(`Excluir a anotação "${anotacaoInicial.title}" para sempre? Isso não pode ser desfeito.`)) return;
    await removerAnotacaoAction(anotacaoInicial.id);
    router.push("/anotacoes");
  }

  if (!editando && anotacaoInicial) {
    return (
      <div className="space-y-4">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold text-fg">{anotacaoInicial.title}</h1>
            {rotuloTopicoAtual ? <p className="mt-1 text-sm text-fg-muted">{rotuloTopicoAtual}</p> : null}
          </div>
          <div className="flex shrink-0 gap-2">
            <Button variante="secundaria" tamanho="sm" onClick={() => setEditando(true)}>
              <Pencil className="h-4 w-4" /> Editar
            </Button>
            <Button variante="perigo" tamanho="sm" onClick={excluir}>
              <Trash2 className="h-4 w-4" /> Excluir
            </Button>
          </div>
        </div>

        {anotacaoInicial.tags.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {anotacaoInicial.tags.map((tag) => (
              <Badge key={tag} tom="neutro">
                {tag}
              </Badge>
            ))}
          </div>
        ) : null}

        <RichTextEditor conteudoInicial={anotacaoInicial.contentJson as JSONContent} editavel={false} />

        <p className="text-xs text-fg-subtle">
          Atualizada em {new Date(anotacaoInicial.updatedAt).toLocaleString("pt-BR")}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="space-y-1.5">
        <Label htmlFor="titulo-anotacao">Título</Label>
        <Input
          id="titulo-anotacao"
          autoFocus={ehNova}
          value={titulo}
          onChange={(event) => setTitulo(event.target.value)}
          placeholder="Ex.: Resumo de funções em Python"
        />
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="topico-anotacao">Tópico vinculado (opcional)</Label>
          <select
            id="topico-anotacao"
            value={topicId}
            onChange={(event) => setTopicId(event.target.value)}
            className="h-10 w-full rounded-lg border border-border-strong bg-surface px-3 text-sm text-fg outline-none focus:border-primary focus:ring-2 focus:ring-primary-soft-bg"
          >
            <option value="">Nenhum (anotação avulsa)</option>
            {topicosDisponiveis.map(({ trilha, topicos }) =>
              topicos.length > 0 ? (
                <optgroup key={trilha.id} label={trilha.title}>
                  {topicos.map((topico) => (
                    <option key={topico.id} value={topico.id}>
                      {topico.rotulo}
                    </option>
                  ))}
                </optgroup>
              ) : null
            )}
          </select>
          <HelperText>Vincular a um tópico ajuda a encontrar a anotação a partir da trilha.</HelperText>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="tags-anotacao">Tags (separadas por vírgula)</Label>
          <Input
            id="tags-anotacao"
            value={tagsTexto}
            onChange={(event) => setTagsTexto(event.target.value)}
            placeholder="Ex.: prova, revisar, dúvida"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label>Conteúdo</Label>
        <RichTextEditor conteudoInicial={conteudo} editavel onMudar={setConteudo} />
      </div>

      {erro ? <ErrorText>{erro}</ErrorText> : null}

      <div className="flex gap-2">
        <Button onClick={validarESalvar} disabled={salvando}>
          <Save className="h-4 w-4" /> {salvando ? "Salvando..." : "Salvar anotação"}
        </Button>
        <Button variante="fantasma" onClick={cancelar} disabled={salvando}>
          <X className="h-4 w-4" /> Cancelar
        </Button>
      </div>
    </div>
  );
}
