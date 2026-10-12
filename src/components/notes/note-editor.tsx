"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle, Check, Loader2, Pencil, Trash2 } from "lucide-react";
import type { JSONContent } from "@tiptap/react";

import { Button } from "@/components/ui/button";
import { Input, Label, HelperText } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { NoteBreadcrumb, type MigalhaDeNavegacao } from "@/components/notes/note-breadcrumb";
import { RichTextEditor, CONTEUDO_ANOTACAO_VAZIA } from "@/components/notes/rich-text-editor";
import { SELECT_VAZIO, Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from "@/components/ui/select";
import { atualizarAnotacaoAction, criarAnotacaoAction, removerAnotacaoAction } from "@/lib/notes/actions";
import type { listarTrilhasParaVinculo, obterAnotacao } from "@/lib/notes/service";

type Anotacao = Awaited<ReturnType<typeof obterAnotacao>>;
type Trilha = Awaited<ReturnType<typeof listarTrilhasParaVinculo>>[number];

interface NoteEditorProps {
  anotacaoInicial?: Anotacao;
  trilhas: Trilha[];
  topicIdInicial?: string;
  trackIdInicial?: string;
  moduleIdInicial?: string;
}

type StatusSalvamento = "ocioso" | "salvando" | "salvo" | "erro";

interface RascunhoAnotacao {
  titulo: string;
  conteudo: JSONContent;
  tagsTexto: string;
  topicId: string;
  trackId: string;
  moduleId: string;
}

// Tempo de espera depois da última tecla antes de salvar — rápido o
// suficiente pra não parecer "atrasado", devagar o suficiente pra não
// disparar uma requisição por caractere digitado.
const ATRASO_AUTOSAVE_MS = 800;

function extrairTags(tagsTexto: string): string[] {
  return Array.from(
    new Set(
      tagsTexto
        .split(",")
        .map((tag) => tag.trim())
        .filter(Boolean)
    )
  );
}

// Reconstrói o JSON do editor como um objeto realmente puro logo antes de
// cruzar a fronteira da Server Action: um bloco de código inserido via
// insertContent() (o CodeMirrorBlock) faz o Next travar com "Cannot access
// toStringTag on the server... temporary client reference" mesmo com um
// payload que já é JSON válido — Prisma aceita o mesmo objeto sem problema
// quando chamado direto, então o problema é só na travessia
// cliente→Server Action, não no formato dos dados. Um round-trip por JSON
// garante um grafo de objetos 100% novo, sem qualquer referência que o React
// possa tentar tratar como "temporary reference" (ver DECISOES.md).
function paraJsonPuro(conteudo: JSONContent): JSONContent {
  return JSON.parse(JSON.stringify(conteudo)) as JSONContent;
}

// Um único componente cobre a criação, a visualização e a edição de uma
// anotação: a visualização usa o mesmo RichTextEditor em modo não-editável
// (editavel=false), lendo o mesmo JSON que a edição escreve — evita um
// segundo renderizador só para o modo leitura.
//
// Salvamento automático (sem botão "Salvar"): qualquer mudança em título,
// conteúdo, tags ou tópico reagenda um único disparo com debounce — nunca uma
// requisição por tecla. Uma nota nova só é criada de verdade quando ganha um
// título (mesma regra que já existia na validação manual); a partir daí,
// toda mudança futura vira atualização na mesma anotação.
// Trilha à qual um módulo pertence, procurando nas trilhas já carregadas.
function trilhaDoModulo(trilhas: Trilha[], moduleId: string | undefined) {
  if (!moduleId) return undefined;
  return trilhas.find((trilha) => trilha.axes.some((eixo) => eixo.modules.some((modulo) => modulo.id === moduleId)));
}

export function NoteEditor({ anotacaoInicial, trilhas, topicIdInicial, trackIdInicial, moduleIdInicial }: NoteEditorProps) {
  const router = useRouter();
  const ehNova = !anotacaoInicial;
  const [editando, setEditando] = useState(ehNova);

  const [titulo, setTitulo] = useState(anotacaoInicial?.title ?? "");
  const [conteudo, setConteudo] = useState<JSONContent>(
    (anotacaoInicial?.contentJson as JSONContent | undefined) ?? CONTEUDO_ANOTACAO_VAZIA
  );
  const [tagsTexto, setTagsTexto] = useState((anotacaoInicial?.tags ?? []).join(", "));
  const [topicId, setTopicId] = useState<string>(anotacaoInicial?.topicId ?? topicIdInicial ?? "");
  // Trilha da anotação: segue o tópico escolhido automaticamente (ver
  // aoTrocarTopico), mas também pode vir sozinha (anotação avulsa criada a
  // partir da aba "Anotações" de uma trilha específica) — nesse caso fica
  // guardada aqui mesmo sem nenhum tópico selecionado.
  const [trackId, setTrackId] = useState<string>(
    anotacaoInicial?.trackId ?? trackIdInicial ?? trilhaDoModulo(trilhas, moduleIdInicial)?.id ?? ""
  );
  const [moduleId, setModuleId] = useState<string>(anotacaoInicial?.moduleId ?? moduleIdInicial ?? "");

  const [anotacaoId, setAnotacaoId] = useState<string | null>(anotacaoInicial?.id ?? null);
  const [status, setStatus] = useState<StatusSalvamento>("ocioso");
  const [erro, setErro] = useState<string | null>(null);
  const [ultimoSalvamentoEm, setUltimoSalvamentoEm] = useState<Date | null>(
    anotacaoInicial ? new Date(anotacaoInicial.updatedAt) : null
  );

  // Espelho em ref do id: o motor de salvamento (useCallback estável, sem
  // depender de re-render) precisa sempre do valor mais recente — o estado
  // acima existe só para reagir na renderização (ex.: trocar de "criando"
  // para "editando uma existente").
  const anotacaoIdRef = useRef(anotacaoId);
  const emSalvamentoRef = useRef(false);
  const pendenteRef = useRef<RascunhoAnotacao | null>(null);
  const temAlteracoesPendentesRef = useRef(false);
  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const ignorarProximaMudancaRef = useRef(true);
  const rascunhoAtualRef = useRef<RascunhoAnotacao>({ titulo, conteudo, tagsTexto, topicId, trackId, moduleId });
  // Último rascunho realmente confirmado pelo servidor — usado só pra evitar
  // sair da edição mostrando um título em branco que nunca chegou a ser
  // salvo (ver concluirEdicao).
  const ultimoSalvoRef = useRef<RascunhoAnotacao | null>(
    anotacaoInicial
      ? {
          titulo: anotacaoInicial.title,
          conteudo: anotacaoInicial.contentJson as JSONContent,
          tagsTexto: (anotacaoInicial.tags ?? []).join(", "),
          topicId: anotacaoInicial.topicId ?? "",
          trackId: anotacaoInicial.trackId ?? "",
          moduleId: anotacaoInicial.moduleId ?? "",
        }
      : null
  );

  useEffect(() => {
    rascunhoAtualRef.current = { titulo, conteudo, tagsTexto, topicId, trackId, moduleId };
  });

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

  // Ao escolher um tópico, módulo e trilha passam a seguir esse tópico
  // automaticamente (mesma regra do servidor) — a pessoa nunca precisa
  // escolher os três separadamente. Ao voltar para "nenhum", o módulo e a
  // trilha atuais são mantidos (não zeram) pra anotação continuar aparecendo
  // naquele módulo e naquela trilha.
  function aoTrocarTopico(novoTopicId: string) {
    setTopicId(novoTopicId);
    if (!novoTopicId) return;
    for (const trilha of trilhas) {
      for (const eixo of trilha.axes) {
        for (const modulo of eixo.modules) {
          if (modulo.topics.some((topico) => topico.id === novoTopicId)) {
            setTrackId(trilha.id);
            setModuleId(modulo.id);
            return;
          }
        }
      }
    }
  }

  const trilhaAtual = useMemo(() => trilhas.find((trilha) => trilha.id === trackId), [trilhas, trackId]);

  // Onde a anotação mora no curso, para a trilha de navegação do topo
  // (Trilha › Módulo › Tópico). Procura nas trilhas carregadas e, se a trilha
  // não estiver lá (ex.: arquivada), cai nos dados que vieram com a anotação.
  const migalhas = useMemo<MigalhaDeNavegacao[]>(() => {
    const idDaTrilha = trilhaAtual?.id ?? anotacaoInicial?.track?.id ?? (trackId || undefined);
    const tituloDaTrilha = trilhaAtual?.title ?? anotacaoInicial?.track?.title;
    if (!idDaTrilha || !tituloDaTrilha) return [{ rotulo: "Anotações", href: "/anotacoes" }];

    const resultado: MigalhaDeNavegacao[] = [{ rotulo: tituloDaTrilha, href: `/trilhas/${idDaTrilha}` }];

    const modulo = trilhaAtual?.axes.flatMap((eixo) => eixo.modules).find((m) => m.id === moduleId);
    const tituloDoModulo = modulo?.title ?? (anotacaoInicial?.module?.id === moduleId ? anotacaoInicial?.module?.title : undefined);
    if (moduleId && tituloDoModulo) {
      resultado.push({ rotulo: tituloDoModulo, href: `/trilhas/${idDaTrilha}?foco=${moduleId}` });
    }

    const topico = modulo?.topics.find((t) => t.id === topicId);
    const tituloDoTopico = topico?.title ?? (anotacaoInicial?.topic?.id === topicId ? anotacaoInicial?.topic?.title : undefined);
    if (topicId && tituloDoTopico) {
      resultado.push({ rotulo: tituloDoTopico, href: `/trilhas/${idDaTrilha}?foco=${topicId}` });
    }

    return resultado;
  }, [trilhaAtual, anotacaoInicial, trackId, moduleId, topicId]);

  // Para onde voltar depois de excluir/abandonar: o módulo de origem (se
  // houver), senão as anotações da trilha, senão a lista geral.
  function destinoDeSaida() {
    if (trackId && moduleId) return `/trilhas/${trackId}?foco=${moduleId}`;
    if (trackId) return `/trilhas/${trackId}/anotacoes`;
    return "/anotacoes";
  }

  // Loop em vez de recursão (chamar a própria função por dentro do finally):
  // o React Compiler não consegue preservar a memoização de um useCallback
  // que referencia a si mesmo — funcionalmente equivalente (processa o
  // rascunho atual, depois verifica se chegou um mais novo enquanto a
  // requisição estava em trânsito, repete até não sobrar nenhum).
  const executarSalvamento = useCallback(async (rascunhoInicial: RascunhoAnotacao) => {
    if (emSalvamentoRef.current) {
      pendenteRef.current = rascunhoInicial; // só a versão mais recente importa — nunca enfileira mais de uma
      return;
    }

    emSalvamentoRef.current = true;
    let proximo: RascunhoAnotacao | null = rascunhoInicial;

    while (proximo) {
      const rascunho = proximo;
      proximo = null;

      const tituloLimpo = rascunho.titulo.trim();
      if (tituloLimpo) {
        setStatus("salvando");
        setErro(null);

        const tags = extrairTags(rascunho.tagsTexto);
        const conteudoPuro = paraJsonPuro(rascunho.conteudo);

        try {
          if (!anotacaoIdRef.current) {
            const criada = await criarAnotacaoAction({
              titulo: tituloLimpo,
              conteudo: conteudoPuro,
              topicId: rascunho.topicId || undefined,
              trackId: rascunho.trackId || undefined,
              moduleId: rascunho.moduleId || undefined,
              tags,
            });
            anotacaoIdRef.current = criada.id;
            setAnotacaoId(criada.id);
            // Deliberadamente NÃO mexe na URL aqui (nem com router.replace,
            // nem com history.replaceState direto): bug real encontrado ao
            // testar — mudar a URL no meio da digitação faz o próprio Next
            // atualizar o cache de rota da Server Action seguinte para o
            // endereço novo, que é a rota /anotacoes/[id] (uma página
            // diferente, que busca a anotação pronta no servidor e renderiza
            // em modo leitura) — resultado: o formulário era substituído pela
            // tela de leitura no meio da digitação, sem nenhum clique. A URL
            // só muda de verdade quando a edição termina (concluirEdicao),
            // que já navega para /anotacoes/{id} nesse momento.
          } else {
            await atualizarAnotacaoAction(anotacaoIdRef.current, {
              titulo: tituloLimpo,
              conteudo: conteudoPuro,
              topicId: rascunho.topicId || null,
              trackId: rascunho.trackId || undefined,
              moduleId: rascunho.moduleId || undefined,
              tags,
            });
          }
          temAlteracoesPendentesRef.current = false;
          ultimoSalvoRef.current = rascunho;
          setStatus("salvo");
          setUltimoSalvamentoEm(new Date());
        } catch (erroSalvar) {
          setStatus("erro");
          setErro(erroSalvar instanceof Error ? erroSalvar.message : "Não foi possível salvar automaticamente.");
        }
      }

      if (pendenteRef.current) {
        proximo = pendenteRef.current;
        pendenteRef.current = null;
      }
    }

    emSalvamentoRef.current = false;
  }, []);

  const flushAgora = useCallback(() => {
    if (debounceRef.current) {
      clearTimeout(debounceRef.current);
      debounceRef.current = null;
    }
    executarSalvamento(rascunhoAtualRef.current);
  }, [executarSalvamento]);

  // Autosave com debounce: qualquer mudança em título, conteúdo, tags ou
  // tópico reagenda um único disparo adiante. A primeira execução depois de
  // entrar em modo de edição (montagem de uma nota nova, ou clicar em
  // "Editar" numa existente) é ignorada de propósito — nada mudou de
  // verdade ainda, só o modo mudou.
  useEffect(() => {
    if (!editando) return;
    if (ignorarProximaMudancaRef.current) {
      ignorarProximaMudancaRef.current = false;
      return;
    }
    temAlteracoesPendentesRef.current = true;
    setStatus((atual) => (atual === "erro" ? atual : "ocioso"));
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      executarSalvamento({ titulo, conteudo, tagsTexto, topicId, trackId, moduleId });
    }, ATRASO_AUTOSAVE_MS);

    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- executarSalvamento é estável (useCallback sem dependências)
  }, [titulo, conteudo, tagsTexto, topicId, trackId, moduleId, editando]);

  // Avisa antes de fechar a aba/janela se ainda houver algo não confirmado
  // pelo servidor (debounce ainda não disparou, ou a requisição está em
  // trânsito).
  useEffect(() => {
    function aoTentarFechar(evento: BeforeUnloadEvent) {
      if (!temAlteracoesPendentesRef.current) return;
      evento.preventDefault();
      evento.returnValue = "";
    }
    window.addEventListener("beforeunload", aoTentarFechar);
    return () => window.removeEventListener("beforeunload", aoTentarFechar);
  }, []);

  // Ao sair da tela por navegação interna (não fecha a aba, então
  // beforeunload não dispara), tenta salvar o que ainda estiver pendente —
  // lê sempre o rascunho mais recente via ref, nunca o da primeira
  // renderização.
  useEffect(() => {
    return () => {
      if (temAlteracoesPendentesRef.current && !emSalvamentoRef.current) {
        executarSalvamento(rascunhoAtualRef.current);
      }
    };
  }, [executarSalvamento]);

  function iniciarEdicao() {
    ignorarProximaMudancaRef.current = true;
    setEditando(true);
  }

  function concluirEdicao() {
    // Título ficou em branco sem nunca ter sido salvo assim (o autosave
    // recusa título vazio) — volta pro último estado que o servidor
    // realmente tem, em vez de sair mostrando um rascunho que não existe lá.
    if (!titulo.trim() && ultimoSalvoRef.current) {
      setTitulo(ultimoSalvoRef.current.titulo);
      setConteudo(ultimoSalvoRef.current.conteudo);
      setTagsTexto(ultimoSalvoRef.current.tagsTexto);
      setTopicId(ultimoSalvoRef.current.topicId);
      setTrackId(ultimoSalvoRef.current.trackId);
      setModuleId(ultimoSalvoRef.current.moduleId);
      setEditando(false);
      return;
    }

    flushAgora();
    if (ehNova) {
      if (anotacaoIdRef.current) {
        router.push(`/anotacoes/${anotacaoIdRef.current}`);
      } else {
        router.push(destinoDeSaida());
      }
      return;
    }
    setEditando(false);
  }

  async function excluir() {
    const id = anotacaoIdRef.current;
    if (!id) return;
    if (!window.confirm(`Excluir a anotação "${titulo}" para sempre? Isso não pode ser desfeito.`)) return;
    await removerAnotacaoAction(id);
    router.push(destinoDeSaida());
  }

  if (!editando && anotacaoId) {
    const tags = extrairTags(tagsTexto);
    return (
      <div className="space-y-4">
        <NoteBreadcrumb migalhas={migalhas} />
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h1 className="break-words text-2xl font-semibold text-fg">{titulo}</h1>
          </div>
          <div className="flex shrink-0 gap-2">
            <Button variante="secundaria" tamanho="sm" onClick={iniciarEdicao}>
              <Pencil className="h-4 w-4" /> Editar
            </Button>
            <Button variante="perigo" tamanho="sm" onClick={excluir}>
              <Trash2 className="h-4 w-4" /> Excluir
            </Button>
          </div>
        </div>

        {tags.length > 0 ? (
          <div className="flex flex-wrap gap-1.5">
            {tags.map((tag) => (
              <Badge key={tag} tom="neutro">
                {tag}
              </Badge>
            ))}
          </div>
        ) : null}

        <RichTextEditor conteudoInicial={conteudo} editavel={false} />

        {ultimoSalvamentoEm ? (
          <p className="text-xs text-fg-subtle">
            Salva automaticamente às{" "}
            {ultimoSalvamentoEm.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
          </p>
        ) : null}
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <NoteBreadcrumb migalhas={migalhas} />
      {/* Altura reservada: o indicador aparece/some/troca de texto a cada
          salvamento, e sem isso a página inteira "pulava" para cima e para
          baixo enquanto a pessoa digitava. */}
      <div className="flex min-h-5 items-center justify-end" role="status" aria-live="polite">
        <IndicadorDeSalvamento status={status} ultimoSalvamentoEm={ultimoSalvamentoEm} erro={erro} onTentarNovamente={flushAgora} />
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="titulo-anotacao">Título</Label>
        <Input
          id="titulo-anotacao"
          autoFocus={ehNova}
          value={titulo}
          onChange={(event) => setTitulo(event.target.value)}
          onBlur={flushAgora}
          placeholder="Ex.: Resumo de funções em Python"
        />
        {!titulo.trim() ? <HelperText>Dê um título para começar a salvar automaticamente.</HelperText> : null}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="space-y-1.5">
          <Label htmlFor="topico-anotacao">Tópico vinculado (opcional)</Label>
          <Select
            value={topicId || SELECT_VAZIO}
            onValueChange={(valor) => aoTrocarTopico(valor === SELECT_VAZIO ? "" : valor)}
          >
            <SelectTrigger id="topico-anotacao">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={SELECT_VAZIO}>Nenhum (anotação avulsa)</SelectItem>
              {topicosDisponiveis.map(({ trilha, topicos }) =>
                topicos.length > 0 ? (
                  <SelectGroup key={trilha.id}>
                    <SelectLabel>{trilha.title}</SelectLabel>
                    {topicos.map((topico) => (
                      <SelectItem key={topico.id} value={topico.id}>
                        {topico.rotulo}
                      </SelectItem>
                    ))}
                  </SelectGroup>
                ) : null
              )}
            </SelectContent>
          </Select>
          <HelperText>
            {!topicId && moduleId && migalhas.length > 1
              ? `Vai aparecer nas anotações do módulo "${migalhas[1].rotulo}", mesmo sem tópico.`
              : !topicId && trilhaAtual
                ? `Vai aparecer nas anotações de "${trilhaAtual.title}", mesmo sem tópico.`
                : "Vincular a um tópico ajuda a encontrar a anotação a partir da trilha."}
          </HelperText>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="tags-anotacao">Tags (separadas por vírgula)</Label>
          <Input
            id="tags-anotacao"
            value={tagsTexto}
            onChange={(event) => setTagsTexto(event.target.value)}
            onBlur={flushAgora}
            placeholder="Ex.: prova, revisar, dúvida"
          />
        </div>
      </div>

      <div className="space-y-1.5">
        <Label>Conteúdo</Label>
        <RichTextEditor conteudoInicial={conteudo} editavel onMudar={setConteudo} onSairDoFoco={flushAgora} />
      </div>

      <div className="flex gap-2">
        <Button variante="fantasma" onClick={concluirEdicao}>
          {ehNova ? "Concluir e voltar para anotações" : "Concluir edição"}
        </Button>
      </div>
    </div>
  );
}

function IndicadorDeSalvamento({
  status,
  ultimoSalvamentoEm,
  erro,
  onTentarNovamente,
}: {
  status: StatusSalvamento;
  ultimoSalvamentoEm: Date | null;
  erro: string | null;
  onTentarNovamente: () => void;
}) {
  if (status === "salvando") {
    return (
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs text-fg-muted">
        <Loader2 className="h-3.5 w-3.5 animate-spin" /> Salvando...
      </span>
    );
  }

  if (status === "erro") {
    return (
      <span className="inline-flex items-center gap-1.5 text-xs text-danger">
        <AlertTriangle className="h-3.5 w-3.5" /> {erro ?? "Erro ao salvar"}
        <button type="button" onClick={onTentarNovamente} className="font-medium underline underline-offset-2 hover:text-danger-soft-fg">
          Tentar novamente
        </button>
      </span>
    );
  }

  if (status === "salvo" && ultimoSalvamentoEm) {
    return (
      <span className="inline-flex items-center gap-1.5 whitespace-nowrap text-xs text-success">
        <Check className="h-3.5 w-3.5" /> Salvo às{" "}
        {ultimoSalvamentoEm.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
      </span>
    );
  }

  return null;
}
