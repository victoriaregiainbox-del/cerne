"use client";

import { useEffect, useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  Plus,
  Trash2,
  Pencil,
  Check,
  X,
  Archive,
  ArchiveRestore,
  PlayCircle,
  ChevronDown,
  ChevronRight,
  Layers,
  HelpCircle,
  CalendarDays,
  FolderOpen,
  NotebookPen,
  CheckCircle2,
  Circle,
} from "lucide-react";

import { Button, buttonClasses } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tooltip } from "@/components/ui/tooltip";
import { useToast } from "@/components/ui/toast";
import { SortableList, ItemArrastavel } from "./sortable-list";
import { TopicStatusSelect, type TopicStatus } from "./topic-status-select";
import { corDaTrilha } from "./track-badge-color";
import { StudyTimerDialog } from "./study-timer-dialog";
import { calcularProgressoDosModulos } from "@/lib/tracks/progress";
import type { obterTrilhaCompleta } from "@/lib/tracks/service";
import { ModuleMaterials } from "@/components/materials/module-materials";
import { ModuleNotes } from "@/components/notes/module-notes";
import {
  criarEixoAction,
  atualizarEixoAction,
  removerEixoAction,
  reordenarEixosAction,
  criarModuloAction,
  atualizarModuloAction,
  removerModuloAction,
  reordenarModulosAction,
  criarTopicoAction,
  atualizarTopicoAction,
  removerTopicoAction,
  reordenarTopicosAction,
  marcarModuloEstudadoAction,
  arquivarTrilhaAction,
  reativarTrilhaAction,
  excluirTrilhaAction,
  atualizarTrilhaAction,
} from "@/lib/tracks/actions";

type Trilha = Awaited<ReturnType<typeof obterTrilhaCompleta>>;
type EixoT = Trilha["axes"][number];
type ModuloT = EixoT["modules"][number];
type TopicoT = ModuloT["topics"][number];

const TAMANHO_MINIMO_NOME = 2; // mesmo mínimo da validação do servidor (validation/tracks.ts)
const TAMANHO_MAXIMO_NOME = 140;

// Nome editável no lugar (eixo, módulo, tópico, subtópico): o lápis fica
// sempre visível (antes só aparecia ao passar o mouse — invisível no
// celular e fácil de nunca perceber que dava para renomear), valida antes
// de mandar e mostra o erro em vez de fechar em silêncio quando o servidor
// recusa ou falha.
function TituloEditavel({
  valor,
  onSalvar,
  className,
  tamanho = "md",
}: {
  valor: string;
  onSalvar: (novoValor: string) => void | Promise<void>;
  className?: string;
  tamanho?: "md" | "sm";
}) {
  const [editando, setEditando] = useState(false);
  const [rascunho, setRascunho] = useState(valor);
  const [erro, setErro] = useState<string | null>(null);
  const [salvando, setSalvando] = useState(false);

  if (!editando) {
    return (
      <button
        type="button"
        onClick={() => {
          setRascunho(valor);
          setErro(null);
          setEditando(true);
        }}
        aria-label={`Renomear "${valor}"`}
        title="Clique para renomear"
        className={`group flex min-w-0 max-w-full items-center gap-1.5 text-left ${className ?? ""}`}
      >
        <span className={`min-w-0 break-words ${tamanho === "sm" ? "text-sm" : "font-medium text-fg"}`}>{valor}</span>
        <Pencil className="h-3 w-3 shrink-0 text-fg-subtle opacity-60 group-hover:opacity-100 group-focus-visible:opacity-100" />
      </button>
    );
  }

  async function confirmar() {
    const novo = rascunho.trim();
    if (novo === valor) {
      setEditando(false);
      return;
    }
    if (novo.length < TAMANHO_MINIMO_NOME) {
      setErro(`O nome precisa ter pelo menos ${TAMANHO_MINIMO_NOME} letras.`);
      return;
    }
    if (novo.length > TAMANHO_MAXIMO_NOME) {
      setErro(`O nome pode ter no máximo ${TAMANHO_MAXIMO_NOME} letras.`);
      return;
    }

    setSalvando(true);
    setErro(null);
    try {
      await onSalvar(novo);
      setEditando(false);
    } catch {
      setErro("Não foi possível salvar o novo nome. Tente de novo.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className="min-w-0 space-y-1">
      <div className="flex items-center gap-1.5">
        <Input
          autoFocus
          value={rascunho}
          maxLength={TAMANHO_MAXIMO_NOME}
          disabled={salvando}
          aria-label="Novo nome"
          aria-invalid={erro ? true : undefined}
          onChange={(event) => {
            setRascunho(event.target.value);
            setErro(null);
          }}
          onKeyDown={(event) => {
            if (event.key === "Enter") void confirmar();
            if (event.key === "Escape") setEditando(false);
          }}
          className={tamanho === "sm" ? "h-7 text-sm" : "h-8"}
        />
        <button
          type="button"
          onClick={() => void confirmar()}
          disabled={salvando}
          aria-label="Salvar novo nome"
          className="rounded p-1 text-success hover:bg-success-soft-bg disabled:opacity-60"
        >
          <Check className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={() => setEditando(false)}
          disabled={salvando}
          aria-label="Cancelar renomeação"
          className="rounded p-1 text-fg-subtle hover:bg-bg-subtle disabled:opacity-60"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
      {erro ? (
        <p role="alert" className="text-xs text-danger">
          {erro}
        </p>
      ) : null}
    </div>
  );
}

export function TrackTree({
  trilha,
  focoId,
  driveDisponivel = false,
}: {
  trilha: Trilha;
  focoId?: string;
  driveDisponivel?: boolean;
}) {
  const router = useRouter();
  const [, iniciarTransicao] = useTransition();
  const [sessaoAberta, setSessaoAberta] = useState<{ moduleId: string; topicId?: string; titulo: string } | null>(
    null
  );

  function atualizar() {
    iniciarTransicao(() => router.refresh());
  }

  // Deep link vindo da busca global (?foco=<id de tópico ou módulo>): rola
  // até o item e o destaca por alguns segundos, depois de dar tempo do eixo
  // e módulo correspondentes já terem sido expandidos (ver AxisSection /
  // ModuleCard abaixo, que usam `focoId` para decidir o estado inicial).
  useEffect(() => {
    if (!focoId) return;
    const quadro = requestAnimationFrame(() => {
      const elemento = document.getElementById(`topico-${focoId}`) ?? document.getElementById(`modulo-${focoId}`);
      if (!elemento) return;
      elemento.scrollIntoView({ behavior: "smooth", block: "center" });
      elemento.classList.add("bg-primary-soft-bg");
      setTimeout(() => elemento.classList.remove("bg-primary-soft-bg"), 2500);
    });
    return () => cancelAnimationFrame(quadro);
  }, [focoId]);

  const todosOsModulos = trilha.axes.flatMap((eixo) => eixo.modules);
  const progressoGeral = calcularProgressoDosModulos(todosOsModulos);
  const cor = corDaTrilha(trilha.color);

  async function handleReordenarEixos(novaOrdem: string[]) {
    await reordenarEixosAction(trilha.id, { ids: novaOrdem });
    atualizar();
  }

  async function handleArquivar() {
    if (trilha.status === "ATIVA") await arquivarTrilhaAction(trilha.id);
    else await reativarTrilhaAction(trilha.id);
    atualizar();
  }

  async function handleExcluir() {
    if (!window.confirm(`Excluir a trilha "${trilha.title}" para sempre? Isso não pode ser desfeito.`)) return;
    await excluirTrilhaAction(trilha.id);
    router.push("/trilhas");
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 max-w-full space-y-2">
          <div className="flex items-center gap-2.5">
            <span className={`h-3.5 w-3.5 shrink-0 rounded-full ${cor.bg}`} aria-hidden="true" />
            <TituloEditavel
              valor={trilha.title}
              onSalvar={async (novoTitulo) => {
                await atualizarTrilhaAction(trilha.id, { titulo: novoTitulo });
                atualizar();
              }}
              className="text-xl sm:text-2xl"
            />
            {trilha.status === "ARQUIVADA" ? <Badge tom="neutro">Arquivada</Badge> : null}
          </div>
          {trilha.description ? <p className="max-w-xl text-sm text-fg-muted">{trilha.description}</p> : null}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link href={`/trilhas/${trilha.id}/flashcards`} className={buttonClasses("secundaria", "sm")}>
            <Layers className="h-4 w-4" /> Flashcards
          </Link>
          <Link href={`/trilhas/${trilha.id}/questoes`} className={buttonClasses("secundaria", "sm")}>
            <HelpCircle className="h-4 w-4" /> Questões
          </Link>
          <Link href={`/calendario?trilha=${trilha.id}`} className={buttonClasses("secundaria", "sm")}>
            <CalendarDays className="h-4 w-4" /> Cronograma
          </Link>
          <Link href={`/trilhas/${trilha.id}/materiais`} className={buttonClasses("secundaria", "sm")}>
            <FolderOpen className="h-4 w-4" /> Materiais
          </Link>
          <Link href={`/trilhas/${trilha.id}/anotacoes`} className={buttonClasses("secundaria", "sm")}>
            <NotebookPen className="h-4 w-4" /> Anotações
          </Link>
          <Button variante="secundaria" tamanho="sm" onClick={handleArquivar}>
            {trilha.status === "ATIVA" ? (
              <>
                <Archive className="h-4 w-4" /> Arquivar
              </>
            ) : (
              <>
                <ArchiveRestore className="h-4 w-4" /> Reativar
              </>
            )}
          </Button>
          <Button variante="perigo" tamanho="sm" onClick={handleExcluir}>
            <Trash2 className="h-4 w-4" /> Excluir
          </Button>
        </div>
      </div>

      <div className="max-w-md space-y-1.5">
        <Progress valor={progressoGeral} rotulo="Progresso geral da trilha" />
        <p className="text-xs text-fg-subtle">{progressoGeral}% concluído no geral</p>
      </div>

      <ComoOrganizarAjuda />

      <SortableList ids={trilha.axes.map((e) => e.id)} onReorder={handleReordenarEixos} className="space-y-4">
        {trilha.axes.map((eixo) => (
          <ItemArrastavel key={eixo.id} id={eixo.id}>
            {({ alcaDeArrasto }) => (
              <AxisSection
                trilhaId={trilha.id}
                eixo={eixo}
                alcaDeArrasto={alcaDeArrasto}
                onMudou={atualizar}
                onAbrirSessao={setSessaoAberta}
                focoId={focoId}
                driveDisponivel={driveDisponivel}
              />
            )}
          </ItemArrastavel>
        ))}
      </SortableList>

      <NovoEixoBotao trilhaId={trilha.id} onCriado={atualizar} />

      {sessaoAberta ? (
        <StudyTimerDialog
          trackId={trilha.id}
          topicId={sessaoAberta.topicId}
          titulo={sessaoAberta.titulo}
          onFechar={() => setSessaoAberta(null)}
          onRegistrada={atualizar}
        />
      ) : null}
    </div>
  );
}

// Explicação simplificada de eixo/módulo/tópico, pensada pra quem está
// montando a trilha na mão (sem gerar por IA) e não sabe o que colocar em
// cada nível — fechada por padrão pra não ocupar espaço de quem já sabe.
function ComoOrganizarAjuda() {
  const [aberto, setAberto] = useState(false);

  return (
    <div className="max-w-xl">
      <button
        type="button"
        onClick={() => setAberto((v) => !v)}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-fg-muted hover:text-fg hover:underline"
      >
        <HelpCircle className="h-3.5 w-3.5" />
        Como organizar eixo, módulo e tópico?
      </button>

      {aberto ? (
        <div className="mt-2 space-y-2 rounded-lg border border-border bg-bg-subtle p-3 text-xs text-fg-muted">
          <p>
            <strong className="text-fg">Eixo</strong> é o grande tema do curso (ex.: &quot;Introdução&quot;,
            &quot;Fundamentos&quot;).
          </p>
          <p>
            <strong className="text-fg">Módulo</strong> é uma aula ou capítulo dentro do eixo.
          </p>
          <p>
            <strong className="text-fg">Tópico</strong> é opcional: um ponto específico dentro do módulo, com
            progresso próprio (Não iniciado → Estudando → Concluído...).
          </p>
          <p>
            Curso simples, sem essa divisão toda? Não precisa criar tópicos — deixe o módulo sem nenhum e use o
            botão <strong className="text-fg">&quot;Marcar como estudado&quot;</strong> que aparece nele.
          </p>
        </div>
      ) : null}
    </div>
  );
}

function NovoEixoBotao({ trilhaId, onCriado }: { trilhaId: string; onCriado: () => void }) {
  const [aberto, setAberto] = useState(false);
  const [titulo, setTitulo] = useState("");

  async function criar() {
    if (!titulo.trim()) return;
    await criarEixoAction(trilhaId, { titulo: titulo.trim() });
    setTitulo("");
    setAberto(false);
    onCriado();
  }

  if (!aberto) {
    return (
      <Button variante="secundaria" onClick={() => setAberto(true)}>
        <Plus className="h-4 w-4" /> Adicionar eixo
      </Button>
    );
  }

  return (
    <Card className="flex max-w-md flex-wrap items-center gap-2">
      <Input
        autoFocus
        className="min-w-0 flex-1 basis-40"
        placeholder="Nome do eixo"
        value={titulo}
        onChange={(event) => setTitulo(event.target.value)}
        onKeyDown={(event) => event.key === "Enter" && criar()}
      />
      <Button tamanho="sm" onClick={criar}>
        Adicionar
      </Button>
      <Button variante="fantasma" tamanho="sm" onClick={() => setAberto(false)}>
        Cancelar
      </Button>
    </Card>
  );
}

function AxisSection({
  trilhaId,
  eixo,
  alcaDeArrasto,
  onMudou,
  onAbrirSessao,
  focoId,
  driveDisponivel,
}: {
  trilhaId: string;
  eixo: EixoT;
  alcaDeArrasto: ReactNode;
  onMudou: () => void;
  onAbrirSessao: (dados: { moduleId: string; topicId?: string; titulo: string }) => void;
  focoId?: string;
  driveDisponivel: boolean;
}) {
  const [expandido, setExpandido] = useState(true);
  const progresso = calcularProgressoDosModulos(eixo.modules);

  async function handleRemover() {
    if (!window.confirm(`Remover o eixo "${eixo.title}" e tudo dentro dele?`)) return;
    await removerEixoAction(trilhaId, eixo.id);
    onMudou();
  }

  async function handleReordenarModulos(novaOrdem: string[]) {
    await reordenarModulosAction(trilhaId, eixo.id, { ids: novaOrdem });
    onMudou();
  }

  return (
    <Card className="p-3 sm:p-5">
      <div className="flex items-center gap-1 sm:gap-2">
        {alcaDeArrasto}
        <button
          type="button"
          onClick={() => setExpandido((v) => !v)}
          className="rounded p-1.5 text-fg-muted sm:p-0"
          aria-label={expandido ? `Recolher o eixo ${eixo.title}` : `Expandir o eixo ${eixo.title}`}
          aria-expanded={expandido}
        >
          {expandido ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
        </button>
        <div className="min-w-0 flex-1">
          <TituloEditavel
            valor={eixo.title}
            onSalvar={async (novoTitulo) => {
              await atualizarEixoAction(trilhaId, eixo.id, { titulo: novoTitulo });
              onMudou();
            }}
          />
        </div>
        <span className="shrink-0 text-xs text-fg-subtle">{progresso}%</span>
        <button
          type="button"
          onClick={handleRemover}
          className="shrink-0 rounded p-2 text-fg-subtle hover:bg-danger-soft-bg hover:text-danger sm:p-1"
          aria-label={`Remover eixo ${eixo.title}`}
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      {expandido ? (
        <div className="ml-3 mt-3 space-y-3 border-l border-border pl-2.5 sm:ml-8 sm:pl-4">
          <SortableList
            ids={eixo.modules.map((m) => m.id)}
            onReorder={handleReordenarModulos}
            className="space-y-3"
          >
            {eixo.modules.map((modulo) => (
              <ItemArrastavel key={modulo.id} id={modulo.id}>
                {({ alcaDeArrasto: alcaModulo }) => (
                  <ModuleCard
                    trilhaId={trilhaId}
                    modulo={modulo}
                    alcaDeArrasto={alcaModulo}
                    onMudou={onMudou}
                    onAbrirSessao={onAbrirSessao}
                    focoId={focoId}
                    driveDisponivel={driveDisponivel}
                  />
                )}
              </ItemArrastavel>
            ))}
          </SortableList>

          <NovoModuloBotao trilhaId={trilhaId} axisId={eixo.id} onCriado={onMudou} />
        </div>
      ) : null}
    </Card>
  );
}

function NovoModuloBotao({
  trilhaId,
  axisId,
  onCriado,
}: {
  trilhaId: string;
  axisId: string;
  onCriado: () => void;
}) {
  const [aberto, setAberto] = useState(false);
  const [titulo, setTitulo] = useState("");

  async function criar() {
    if (!titulo.trim()) return;
    await criarModuloAction(trilhaId, axisId, { titulo: titulo.trim() });
    setTitulo("");
    setAberto(false);
    onCriado();
  }

  if (!aberto) {
    return (
      <Button variante="fantasma" tamanho="sm" onClick={() => setAberto(true)}>
        <Plus className="h-4 w-4" /> Adicionar módulo
      </Button>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Input
        autoFocus
        placeholder="Nome do módulo"
        value={titulo}
        onChange={(event) => setTitulo(event.target.value)}
        onKeyDown={(event) => event.key === "Enter" && criar()}
        className="h-8 min-w-0 flex-1 basis-40 text-sm"
      />
      <Button tamanho="sm" onClick={criar}>
        Adicionar
      </Button>
      <Button variante="fantasma" tamanho="sm" onClick={() => setAberto(false)}>
        Cancelar
      </Button>
    </div>
  );
}

function ModuleCard({
  trilhaId,
  modulo,
  alcaDeArrasto,
  onMudou,
  onAbrirSessao,
  focoId,
  driveDisponivel,
}: {
  trilhaId: string;
  modulo: ModuloT;
  alcaDeArrasto: ReactNode;
  onMudou: () => void;
  onAbrirSessao: (dados: { moduleId: string; topicId?: string; titulo: string }) => void;
  focoId?: string;
  driveDisponivel: boolean;
}) {
  // Um link vindo da busca global (?foco=...) pode apontar para o próprio
  // módulo (materiais) ou para um tópico/subtópico dentro dele — nos dois
  // casos o módulo precisa nascer expandido para o alvo ficar visível.
  const contemAlvo =
    !!focoId &&
    (modulo.id === focoId || modulo.topics.some((t) => t.id === focoId || t.subtopics?.some((s) => s.id === focoId)));
  const [expandido, setExpandido] = useState(contemAlvo);
  const [notasAbertas, setNotasAbertas] = useState(false);
  const progresso = calcularProgressoDosModulos([modulo]);
  const semTopicos = modulo.topics.length === 0;

  async function handleRemover() {
    if (!window.confirm(`Remover o módulo "${modulo.title}" e tudo dentro dele?`)) return;
    await removerModuloAction(trilhaId, modulo.id);
    onMudou();
  }

  async function handleReordenarTopicos(novaOrdem: string[]) {
    await reordenarTopicosAction(trilhaId, modulo.id, { ids: novaOrdem });
    onMudou();
  }

  async function handleMarcarEstudado() {
    await marcarModuloEstudadoAction(trilhaId, modulo.id, { estudado: !modulo.manualCompletedAt });
    onMudou();
  }

  return (
    <div id={`modulo-${modulo.id}`} className="rounded-lg border border-border bg-bg-subtle p-2.5 transition-colors sm:p-3">
      {/* No celular o título ocupa a primeira linha e os botões (progresso,
          anotações, estudar, remover) descem para a segunda; a partir de `sm`
          tudo volta a ficar numa linha só. */}
      <div className="flex flex-wrap items-center gap-x-1 gap-y-2 sm:gap-x-2">
        {alcaDeArrasto}
        <button
          type="button"
          onClick={() => setExpandido((v) => !v)}
          className="rounded p-1.5 text-fg-muted sm:p-0"
          aria-label={expandido ? `Recolher o módulo ${modulo.title}` : `Expandir o módulo ${modulo.title}`}
          aria-expanded={expandido}
        >
          {expandido ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
        </button>
        <div className="min-w-0 flex-1 basis-40">
          <TituloEditavel
            valor={modulo.title}
            tamanho="sm"
            onSalvar={async (novoTitulo) => {
              await atualizarModuloAction(trilhaId, modulo.id, { titulo: novoTitulo });
              onMudou();
            }}
          />
        </div>
        <div className="flex w-full flex-wrap items-center gap-2 sm:ml-auto sm:w-auto sm:flex-nowrap">
        <span className="text-xs text-fg-subtle">{progresso}%</span>
        {modulo.notes.length > 0 ? (
          <Tooltip conteudo={`${modulo.notes.length} ${modulo.notes.length === 1 ? "anotação" : "anotações"} neste módulo — clique para ver`}>
            <button
              type="button"
              onClick={() => {
                setExpandido(true);
                setNotasAbertas(true);
              }}
              className="inline-flex items-center gap-1 rounded-md bg-primary-soft-bg px-2 py-1.5 text-xs font-medium sm:px-1.5 sm:py-1 text-primary-soft-fg transition-colors hover:opacity-80"
              aria-label={`Ver ${modulo.notes.length} ${modulo.notes.length === 1 ? "anotação" : "anotações"} do módulo ${modulo.title}`}
            >
              <NotebookPen className="h-3.5 w-3.5" />
              {modulo.notes.length}
            </button>
          </Tooltip>
        ) : null}
        {semTopicos ? (
          <Tooltip conteudo="Esse módulo não tem tópicos — marque aqui quando terminar de estudá-lo. Isso só atualiza o progresso, não conta como sessão de estudo.">
            <button
              type="button"
              onClick={handleMarcarEstudado}
              aria-pressed={!!modulo.manualCompletedAt}
              className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-1.5 text-xs font-medium transition-colors sm:py-1 ${
                modulo.manualCompletedAt
                  ? "border-transparent bg-success-soft-bg text-success-soft-fg"
                  : "border-border-strong text-fg-muted hover:text-fg"
              }`}
            >
              {modulo.manualCompletedAt ? (
                <CheckCircle2 className="h-3.5 w-3.5" />
              ) : (
                <Circle className="h-3.5 w-3.5" />
              )}
              {modulo.manualCompletedAt ? "Estudado" : "Marcar como estudado"}
            </button>
          </Tooltip>
        ) : null}
        <Button
          variante="fantasma"
          tamanho="sm"
          onClick={() => onAbrirSessao({ moduleId: modulo.id, titulo: modulo.title })}
        >
          <PlayCircle className="h-4 w-4" /> Estudar
        </Button>
        <button
          type="button"
          onClick={handleRemover}
          className="ml-auto rounded p-2 text-fg-subtle hover:bg-danger-soft-bg hover:text-danger sm:ml-0 sm:p-1"
          aria-label={`Remover módulo ${modulo.title}`}
        >
          <Trash2 className="h-4 w-4" />
        </button>
        </div>
      </div>

      {expandido ? (
        <div className="ml-2 mt-3 space-y-3 border-l border-border pl-2.5 sm:ml-8 sm:pl-4">
          {modulo.description ? <p className="text-sm text-fg-muted">{modulo.description}</p> : null}

          <DetalhesModulo modulo={modulo} />

          <ModuleMaterials
            moduleId={modulo.id}
            trackId={trilhaId}
            materiais={modulo.materials}
            driveDisponivel={driveDisponivel}
          />

          <ModuleNotes
            moduleId={modulo.id}
            anotacoes={modulo.notes}
            aberto={notasAbertas}
            onMudarAberto={setNotasAbertas}
          />

          <SortableList
            ids={modulo.topics.map((t) => t.id)}
            onReorder={handleReordenarTopicos}
            className="space-y-1.5"
          >
            {modulo.topics.map((topico) => (
              <ItemArrastavel key={topico.id} id={topico.id}>
                {({ alcaDeArrasto: alcaTopico }) => (
                  <TopicRow
                    trilhaId={trilhaId}
                    moduleId={modulo.id}
                    topico={topico}
                    quantidadeAnotacoes={modulo.notes.filter((nota) => nota.topicId === topico.id).length}
                    alcaDeArrasto={alcaTopico}
                    onMudou={onMudou}
                    onAbrirSessao={onAbrirSessao}
                  />
                )}
              </ItemArrastavel>
            ))}
          </SortableList>

          <NovoTopicoBotao trilhaId={trilhaId} moduleId={modulo.id} onCriado={onMudou} />
        </div>
      ) : null}
    </div>
  );
}

function DetalhesModulo({ modulo }: { modulo: ModuloT }) {
  const [aberto, setAberto] = useState(false);

  if (!aberto) {
    return (
      <button type="button" onClick={() => setAberto(true)} className="py-1 text-left text-xs font-medium text-fg-muted hover:text-fg hover:underline">
        Ver objetivos, critério de domínio e glossário
      </button>
    );
  }

  const glossario = Array.isArray(modulo.glossary)
    ? (modulo.glossary as { termo: string; definicao: string }[])
    : [];

  return (
    <div className="space-y-3 rounded-lg border border-border bg-surface p-3 text-sm">
      {modulo.objectives.length > 0 ? (
        <div>
          <p className="font-medium text-fg">Objetivos de aprendizagem</p>
          <ul className="mt-1 list-inside list-disc space-y-0.5 text-fg-muted">
            {modulo.objectives.map((objetivo) => (
              <li key={objetivo.id}>{objetivo.description}</li>
            ))}
          </ul>
        </div>
      ) : null}

      {modulo.masteryCriteria ? (
        <div>
          <p className="font-medium text-fg">Critério de domínio</p>
          <p className="text-fg-muted">{modulo.masteryCriteria}</p>
        </div>
      ) : null}

      {modulo.commonMistakes.length > 0 ? (
        <div>
          <p className="font-medium text-fg">Erros comuns</p>
          <ul className="mt-1 list-inside list-disc space-y-0.5 text-fg-muted">
            {modulo.commonMistakes.map((erro, indice) => (
              <li key={indice}>{erro}</li>
            ))}
          </ul>
        </div>
      ) : null}

      {glossario.length > 0 ? (
        <div>
          <p className="font-medium text-fg">Glossário</p>
          <dl className="mt-1 space-y-1">
            {glossario.map((item) => (
              <div key={item.termo}>
                <dt className="inline font-medium text-fg">{item.termo}: </dt>
                <dd className="inline text-fg-muted">{item.definicao}</dd>
              </div>
            ))}
          </dl>
        </div>
      ) : null}

      <button type="button" onClick={() => setAberto(false)} className="text-xs font-medium text-fg-muted hover:underline">
        Recolher
      </button>
    </div>
  );
}

function NovoTopicoBotao({
  trilhaId,
  moduleId,
  onCriado,
}: {
  trilhaId: string;
  moduleId: string;
  onCriado: () => void;
}) {
  const [aberto, setAberto] = useState(false);
  const [titulo, setTitulo] = useState("");

  async function criar() {
    if (!titulo.trim()) return;
    await criarTopicoAction(trilhaId, moduleId, { titulo: titulo.trim() });
    setTitulo("");
    setAberto(false);
    onCriado();
  }

  if (!aberto) {
    return (
      <Button variante="fantasma" tamanho="sm" onClick={() => setAberto(true)}>
        <Plus className="h-4 w-4" /> Adicionar tópico
      </Button>
    );
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Input
        autoFocus
        placeholder="Nome do tópico"
        value={titulo}
        onChange={(event) => setTitulo(event.target.value)}
        onKeyDown={(event) => event.key === "Enter" && criar()}
        className="h-8 min-w-0 flex-1 basis-40 text-sm"
      />
      <Button tamanho="sm" onClick={criar}>
        Adicionar
      </Button>
      <Button variante="fantasma" tamanho="sm" onClick={() => setAberto(false)}>
        Cancelar
      </Button>
    </div>
  );
}

function TopicRow({
  trilhaId,
  moduleId,
  topico,
  quantidadeAnotacoes,
  alcaDeArrasto,
  onMudou,
  onAbrirSessao,
}: {
  trilhaId: string;
  moduleId: string;
  topico: TopicoT;
  quantidadeAnotacoes: number;
  alcaDeArrasto: ReactNode;
  onMudou: () => void;
  onAbrirSessao: (dados: { moduleId: string; topicId?: string; titulo: string }) => void;
}) {
  const { notificarConquistas } = useToast();

  async function handleStatus(novoStatus: TopicStatus) {
    const resultado = await atualizarTopicoAction(trilhaId, topico.id, { status: novoStatus });
    notificarConquistas(resultado.conquistasDesbloqueadas);
    onMudou();
  }

  async function handleRemover() {
    await removerTopicoAction(trilhaId, topico.id);
    onMudou();
  }

  return (
    <div id={`topico-${topico.id}`} className="space-y-1 rounded-md transition-colors">
      <div className="flex flex-wrap items-center gap-x-1 gap-y-1 rounded-md py-1 hover:bg-surface sm:gap-x-2">
        {alcaDeArrasto}
        <div className="min-w-0 flex-1 basis-32">
          <TituloEditavel
            valor={topico.title}
            tamanho="sm"
            className="text-fg"
            onSalvar={async (novoTitulo) => {
              await atualizarTopicoAction(trilhaId, topico.id, { titulo: novoTitulo });
              onMudou();
            }}
          />
        </div>
        <button
          type="button"
          onClick={() => onAbrirSessao({ moduleId, topicId: topico.id, titulo: topico.title })}
          className="rounded p-2 text-fg-subtle hover:bg-bg-subtle hover:text-fg sm:p-1"
          aria-label={`Estudar ${topico.title}`}
        >
          <PlayCircle className="h-4 w-4" />
        </button>
        <Tooltip
          conteudo={
            quantidadeAnotacoes > 0
              ? `${quantidadeAnotacoes} ${quantidadeAnotacoes === 1 ? "anotação" : "anotações"} sobre este tópico — clique para criar outra`
              : "Nova anotação sobre este tópico"
          }
        >
          <Link
            href={`/anotacoes/nova?topicId=${topico.id}`}
            className={`inline-flex items-center gap-0.5 rounded p-2 hover:bg-bg-subtle sm:p-1 ${
              quantidadeAnotacoes > 0 ? "text-primary" : "text-fg-subtle hover:text-fg"
            }`}
            aria-label={`Nova anotação sobre ${topico.title}`}
          >
            <NotebookPen className="h-4 w-4" />
            {quantidadeAnotacoes > 0 ? <span className="text-xs font-medium">{quantidadeAnotacoes}</span> : null}
          </Link>
        </Tooltip>
        <TopicStatusSelect value={topico.status as TopicStatus} onChange={handleStatus} />
        <button
          type="button"
          onClick={handleRemover}
          className="rounded p-2 text-fg-subtle hover:bg-danger-soft-bg hover:text-danger sm:p-1"
          aria-label={`Remover tópico ${topico.title}`}
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      {topico.subtopics?.length ? (
        <ul className="ml-6 space-y-1 border-l border-border pl-3">
          {topico.subtopics.map((sub) => (
            <li key={sub.id} className="flex items-center gap-2 py-0.5">
              <div className="min-w-0 flex-1">
                <TituloEditavel
                  valor={sub.title}
                  tamanho="sm"
                  className="text-fg-muted"
                  onSalvar={async (novoTitulo) => {
                    await atualizarTopicoAction(trilhaId, sub.id, { titulo: novoTitulo });
                    onMudou();
                  }}
                />
              </div>
              <TopicStatusSelect
                value={sub.status as TopicStatus}
                onChange={async (novoStatus) => {
                  const resultado = await atualizarTopicoAction(trilhaId, sub.id, { status: novoStatus });
                  notificarConquistas(resultado.conquistasDesbloqueadas);
                  onMudou();
                }}
              />
            </li>
          ))}
        </ul>
      ) : null}
    </div>
  );
}
