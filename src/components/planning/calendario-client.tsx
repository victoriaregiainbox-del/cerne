"use client";

import { useCallback, useEffect, useMemo, useState, type CSSProperties } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, CalendarDays, History } from "lucide-react";
import {
  DndContext,
  PointerSensor,
  useSensor,
  useSensors,
  useDraggable,
  useDroppable,
  type DragEndEvent,
} from "@dnd-kit/core";

import { cn } from "@/lib/cn";
import { Button } from "@/components/ui/button";
import { ErrorText } from "@/components/ui/input";
import { EmptyState } from "@/components/ui/empty-state";
import { corDaTrilha } from "@/components/tracks/track-badge-color";
import { GerarCronogramaDialog } from "@/components/planning/gerar-cronograma-dialog";
import { LimparCronogramaDialog } from "@/components/planning/limpar-cronograma-dialog";
import { ReplanejarButton } from "@/components/planning/replanejar-button";
import { EventoDetalheDialog } from "@/components/planning/evento-detalhe-dialog";
import type { FaixaEditavel } from "@/components/planning/disponibilidade-editor";
import { DIAS_DA_SEMANA_ABREVIADOS } from "@/components/planning/rotulos";
import {
  contarBlocosAtrasadosAction,
  listarEventosPeriodoAction,
  moverEventoAction,
} from "@/lib/planning/actions";
import type { EventoCalendario } from "@/components/planning/tipos";

type Visao = "dia" | "semana" | "mes";

const HORA_INICIO = 6;
const HORA_FIM = 23; // exclusivo
const ALTURA_HORA_PX = 56;

function inicioDoDia(data: Date): Date {
  const copia = new Date(data);
  copia.setHours(0, 0, 0, 0);
  return copia;
}

function inicioDaSemana(data: Date): Date {
  const copia = inicioDoDia(data);
  copia.setDate(copia.getDate() - copia.getDay());
  return copia;
}

function adicionarDias(data: Date, dias: number): Date {
  const copia = new Date(data);
  copia.setDate(copia.getDate() + dias);
  return copia;
}

function mesmoDia(a: Date, b: Date): boolean {
  return a.toDateString() === b.toDateString();
}

function calcularIntervalo(visao: Visao, dataReferencia: Date): { inicio: Date; fim: Date } {
  if (visao === "dia") {
    const inicio = inicioDoDia(dataReferencia);
    return { inicio, fim: adicionarDias(inicio, 1) };
  }
  if (visao === "semana") {
    const inicio = inicioDaSemana(dataReferencia);
    return { inicio, fim: adicionarDias(inicio, 7) };
  }
  const primeiroDoMes = new Date(dataReferencia.getFullYear(), dataReferencia.getMonth(), 1);
  const ultimoDoMes = new Date(dataReferencia.getFullYear(), dataReferencia.getMonth() + 1, 0);
  const inicio = inicioDaSemana(primeiroDoMes);
  const fim = adicionarDias(inicioDaSemana(ultimoDoMes), 7);
  return { inicio, fim };
}

function listarDias(inicio: Date, fim: Date): Date[] {
  const dias: Date[] = [];
  let cursor = inicio;
  while (cursor < fim) {
    dias.push(cursor);
    cursor = adicionarDias(cursor, 1);
  }
  return dias;
}

interface Trilha {
  id: string;
  title: string;
  color: string;
}

export function CalendarioClient({
  trilhas,
  disponibilidadeInicial,
  trilhaPreSelecionadaId,
}: {
  trilhas: Trilha[];
  disponibilidadeInicial: { faixas: FaixaEditavel[]; horasSemanais: number | null };
  trilhaPreSelecionadaId?: string;
}) {
  const [visao, setVisao] = useState<Visao>("semana");

  // No celular a semana (7 colunas) não cabe sem rolar de lado, então a
  // tela abre na visão de dia. Feito num efeito (e não no estado inicial)
  // para o primeiro desenho ser igual ao do servidor e não gerar aviso de
  // hidratação; quem troca de visão depois continua escolhendo à vontade.
  useEffect(() => {
    if (window.matchMedia("(max-width: 639px)").matches) {
      queueMicrotask(() => setVisao("dia"));
    }
  }, []);
  const [dataReferencia, setDataReferencia] = useState(() => inicioDoDia(new Date()));
  const [eventos, setEventos] = useState<EventoCalendario[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [eventoSelecionado, setEventoSelecionado] = useState<EventoCalendario | null>(null);
  const [blocosAtrasados, setBlocosAtrasados] = useState(0);
  const [erro, setErro] = useState<string | null>(null);

  const { inicio, fim } = useMemo(() => calcularIntervalo(visao, dataReferencia), [visao, dataReferencia]);

  // Não define setCarregando(true) de forma síncrona aqui de propósito: só a
  // primeira carga (estado inicial já é `true`) mostra o estado de
  // carregamento — trocar de dia/semana/mês depois só troca os dados quando
  // chegam, sem piscar um "carregando" a cada navegação.
  const carregar = useCallback(async () => {
    try {
      const [lista, atrasados] = await Promise.all([
        listarEventosPeriodoAction(inicio.toISOString(), fim.toISOString()),
        contarBlocosAtrasadosAction(),
      ]);
      setEventos(lista);
      setBlocosAtrasados(atrasados);
      setErro(null);
    } catch (erroCapturado) {
      setErro(erroCapturado instanceof Error ? erroCapturado.message : "Não foi possível carregar o calendário.");
    } finally {
      setCarregando(false);
    }
  }, [inicio, fim]);

  useEffect(() => {
    // Busca de dados por Server Action ao trocar de período — não dá pra
    // derivar isso durante a renderização, então a regra de "sem setState
    // síncrono em efeito" não se aplica aqui (é exatamente o caso de uso
    // dela: sincronizar com um sistema externo, o banco).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    carregar();
  }, [carregar]);

  const sensors = useSensors(useSensor(PointerSensor, { activationConstraint: { distance: 6 } }));

  async function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over) return;

    const eventoArrastado = eventos.find((e) => e.id === active.id);
    if (!eventoArrastado) return;

    const [diaISO, horaTexto] = String(over.id).split("|");
    const novaHora = Number(horaTexto);
    const inicioOriginal = new Date(eventoArrastado.start);
    const duracaoMs = new Date(eventoArrastado.end).getTime() - inicioOriginal.getTime();

    const novoInicio = new Date(`${diaISO}T00:00:00`);
    novoInicio.setHours(novaHora, 0, 0, 0);
    const novoFim = new Date(novoInicio.getTime() + duracaoMs);

    if (novoInicio.getTime() === inicioOriginal.getTime()) return;

    const anterior = eventos;
    setEventos((atual) =>
      atual.map((e) => (e.id === eventoArrastado.id ? { ...e, start: novoInicio, end: novoFim } : e))
    );

    try {
      await moverEventoAction(eventoArrastado.id, { start: novoInicio.toISOString(), end: novoFim.toISOString() });
    } catch (erroCapturado) {
      setEventos(anterior);
      setErro(erroCapturado instanceof Error ? erroCapturado.message : "Não foi possível mover o bloco.");
    }
  }

  function navegar(delta: number) {
    setDataReferencia((atual) => {
      if (visao === "dia") return adicionarDias(atual, delta);
      if (visao === "semana") return adicionarDias(atual, delta * 7);
      return new Date(atual.getFullYear(), atual.getMonth() + delta, 1);
    });
  }

  const rotuloIntervalo = useMemo(() => {
    if (visao === "dia") {
      return dataReferencia.toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "long", year: "numeric" });
    }
    if (visao === "semana") {
      const inicioSemana = inicioDaSemana(dataReferencia);
      const fimSemana = adicionarDias(inicioSemana, 6);
      const mesmoMes = inicioSemana.getMonth() === fimSemana.getMonth();
      return `${inicioSemana.getDate()} ${mesmoMes ? "" : inicioSemana.toLocaleDateString("pt-BR", { month: "short" })} – ${fimSemana.getDate()} de ${fimSemana.toLocaleDateString("pt-BR", { month: "long", year: "numeric" })}`;
    }
    return dataReferencia.toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
  }, [visao, dataReferencia]);

  const diasVisiveis = useMemo(() => {
    if (visao === "mes") return listarDias(inicio, fim);
    return listarDias(inicio, fim);
  }, [inicio, fim, visao]);

  function abrirDia(dia: Date) {
    setDataReferencia(dia);
    setVisao("dia");
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <h1 className="text-2xl font-semibold text-fg">Calendário</h1>
          <p className="text-sm text-fg-muted">Seus blocos de estudo, gerados ou criados à mão.</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <ReplanejarButton blocosAtrasados={blocosAtrasados} onReplanejado={carregar} />
          <LimparCronogramaDialog trilhas={trilhas} onLimpo={carregar} />
          <GerarCronogramaDialog
            trilhas={trilhas}
            trilhaPreSelecionadaId={trilhaPreSelecionadaId}
            faixasIniciais={disponibilidadeInicial.faixas}
            horasSemanaisIniciais={disponibilidadeInicial.horasSemanais}
            onGerado={carregar}
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-1.5">
          <Button variante="fantasma" tamanho="sm" onClick={() => navegar(-1)} aria-label="Período anterior">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variante="secundaria" tamanho="sm" onClick={() => setDataReferencia(inicioDoDia(new Date()))}>
            Hoje
          </Button>
          <Button variante="fantasma" tamanho="sm" onClick={() => navegar(1)} aria-label="Próximo período">
            <ChevronRight className="h-4 w-4" />
          </Button>
          <span className="ml-1 text-sm font-medium capitalize text-fg">{rotuloIntervalo}</span>
        </div>

        <div className="flex max-w-full flex-wrap items-center gap-1 rounded-lg border border-border bg-bg-subtle p-1">
          {(
            [
              ["dia", "Dia"],
              ["semana", "Semana"],
              ["mes", "Mês"],
            ] as [Visao, string][]
          ).map(([valor, rotulo]) => (
            <button
              key={valor}
              type="button"
              onClick={() => setVisao(valor)}
              className={cn(
                "rounded-md px-3 py-2 text-sm font-medium transition-colors sm:py-1.5",
                visao === valor ? "bg-surface text-fg shadow-sm" : "text-fg-muted hover:text-fg"
              )}
            >
              {rotulo}
            </button>
          ))}
          <Link
            href="/calendario/linha-do-tempo"
            className="flex items-center gap-1 rounded-md px-3 py-2 text-sm font-medium text-fg-muted hover:text-fg sm:py-1.5"
          >
            <History className="h-3.5 w-3.5" /> Linha do tempo
          </Link>
        </div>
      </div>

      {erro ? <ErrorText>{erro}</ErrorText> : null}

      {trilhas.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {trilhas.map((trilha) => {
            const cor = corDaTrilha(trilha.color);
            return (
              <span key={trilha.id} className={cn("inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium", cor.chip)}>
                <span className={cn("h-2 w-2 rounded-full", cor.bg)} />
                {trilha.title}
              </span>
            );
          })}
        </div>
      ) : null}

      {!carregando && eventos.length === 0 ? (
        <EmptyState
          icone={<CalendarDays />}
          titulo="Nenhum bloco de estudo neste período"
          descricao="Gere um cronograma a partir da sua disponibilidade e do conteúdo pendente das suas trilhas, ou crie um bloco manualmente."
        />
      ) : (
        <DndContext sensors={sensors} onDragEnd={handleDragEnd}>
          {visao === "mes" ? (
            <GradeMes dias={diasVisiveis} eventos={eventos} mesReferencia={dataReferencia} onClickDia={abrirDia} />
          ) : (
            <GradeDeHoras dias={diasVisiveis} eventos={eventos} onClickEvento={setEventoSelecionado} />
          )}
        </DndContext>
      )}

      {eventoSelecionado ? (
        <EventoDetalheDialog
          evento={eventoSelecionado}
          onFechar={() => setEventoSelecionado(null)}
          onMudou={carregar}
        />
      ) : null}
    </div>
  );
}

// ---------------------------------------------------------------------------
// Visão de dia/semana: grade de horas com blocos arrastáveis
// ---------------------------------------------------------------------------

function GradeDeHoras({
  dias,
  eventos,
  onClickEvento,
}: {
  dias: Date[];
  eventos: EventoCalendario[];
  onClickEvento: (evento: EventoCalendario) => void;
}) {
  const horas = Array.from({ length: HORA_FIM - HORA_INICIO }, (_, i) => HORA_INICIO + i);
  const alturaTotal = horas.length * ALTURA_HORA_PX;

  return (
    <div className="overflow-x-auto rounded-lg border border-border bg-surface">
      <div className={cn("flex", dias.length > 1 && "min-w-[640px]")}>
        <div className="w-12 shrink-0 border-r border-border sm:w-14">
          <div className="h-10 border-b border-border" />
          {horas.map((hora) => (
            <div key={hora} style={{ height: ALTURA_HORA_PX }} className="border-b border-border/60 pr-2 text-right text-[11px] text-fg-subtle">
              <span className="relative -top-2">{String(hora).padStart(2, "0")}:00</span>
            </div>
          ))}
        </div>

        {dias.map((dia) => {
          const eventosDoDia = eventos.filter((evento) => mesmoDia(new Date(evento.start), dia));
          const diaISO = dia.toISOString().slice(0, 10);
          const hoje = mesmoDia(dia, new Date());

          return (
            <div key={diaISO} className="min-w-0 flex-1 border-r border-border last:border-r-0">
              <div className={cn("flex h-10 flex-col items-center justify-center border-b border-border text-xs", hoje && "bg-primary-soft-bg")}>
                <span className={cn("font-medium", hoje ? "text-primary-soft-fg" : "text-fg")}>
                  {DIAS_DA_SEMANA_ABREVIADOS[dia.getDay()]} {dia.getDate()}
                </span>
              </div>
              <div className="relative" style={{ height: alturaTotal }}>
                {horas.map((hora) => (
                  <CelulaDropavel key={hora} id={`${diaISO}|${hora}`} top={(hora - HORA_INICIO) * ALTURA_HORA_PX} />
                ))}
                {eventosDoDia.map((evento) => (
                  <BlocoEvento key={evento.id} evento={evento} onClick={() => onClickEvento(evento)} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function CelulaDropavel({ id, top }: { id: string; top: number }) {
  const { setNodeRef, isOver } = useDroppable({ id });
  return (
    <div
      ref={setNodeRef}
      style={{ top, height: ALTURA_HORA_PX }}
      className={cn("absolute inset-x-0 border-b border-border/40", isOver && "bg-primary-soft-bg")}
    />
  );
}

function BlocoEvento({ evento, onClick }: { evento: EventoCalendario; onClick: () => void }) {
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({ id: evento.id });
  // "Agora" fixado no momento em que o bloco aparece em tela (não recalculado
  // a cada render) — evita chamar Date.now() durante a renderização.
  const [agora] = useState(() => Date.now());
  const inicio = new Date(evento.start);
  const fim = new Date(evento.end);
  const cor = evento.track ? corDaTrilha(evento.track.color) : null;
  const atrasado = !evento.concluido && evento.source === "PORTAL" && fim.getTime() < agora;

  const topPx = ((inicio.getHours() * 60 + inicio.getMinutes() - HORA_INICIO * 60) / 60) * ALTURA_HORA_PX;
  const alturaPx = Math.max(22, ((fim.getTime() - inicio.getTime()) / 60000 / 60) * ALTURA_HORA_PX - 2);

  const style: CSSProperties = {
    position: "absolute",
    top: topPx,
    height: alturaPx,
    left: 3,
    right: 3,
    zIndex: isDragging ? 30 : 10,
    transform: transform ? `translate3d(${transform.x}px, ${transform.y}px, 0)` : undefined,
  };

  return (
    <button
      ref={setNodeRef}
      type="button"
      {...listeners}
      {...attributes}
      onClick={onClick}
      style={style}
      className={cn(
        "touch-none overflow-hidden rounded-md border px-1.5 py-1 text-left text-xs shadow-sm",
        cor ? cn(cor.border, cor.chip) : "border-border bg-bg-subtle text-fg",
        evento.concluido && "opacity-60",
        atrasado && "ring-1 ring-warning",
        isDragging && "opacity-70 shadow-md"
      )}
      title={evento.title}
    >
      <p className={cn("truncate font-medium", evento.concluido && "line-through")}>{evento.title}</p>
      {alturaPx > 30 ? (
        <p className="truncate text-[10px] opacity-80">
          {inicio.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}–
          {fim.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
        </p>
      ) : null}
    </button>
  );
}

// ---------------------------------------------------------------------------
// Visão de mês
// ---------------------------------------------------------------------------

function GradeMes({
  dias,
  eventos,
  mesReferencia,
  onClickDia,
}: {
  dias: Date[];
  eventos: EventoCalendario[];
  mesReferencia: Date;
  onClickDia: (dia: Date) => void;
}) {
  return (
    <div className="grid grid-cols-7 gap-px overflow-hidden rounded-lg border border-border bg-border">
      {DIAS_DA_SEMANA_ABREVIADOS.map((rotulo) => (
        <div key={rotulo} className="bg-bg-subtle p-1 text-center text-[10px] font-medium uppercase text-fg-muted sm:p-2 sm:text-xs">
          {rotulo}
        </div>
      ))}
      {dias.map((dia) => {
        const eventosDoDia = eventos
          .filter((evento) => mesmoDia(new Date(evento.start), dia))
          .sort((a, b) => new Date(a.start).getTime() - new Date(b.start).getTime());
        const foraDoMes = dia.getMonth() !== mesReferencia.getMonth();
        const hoje = mesmoDia(dia, new Date());

        return (
          <button
            key={dia.toISOString()}
            type="button"
            onClick={() => onClickDia(dia)}
            className={cn(
              "min-h-[60px] min-w-0 space-y-1 bg-surface p-1 text-left align-top transition-colors hover:bg-bg-subtle sm:min-h-[96px] sm:p-1.5",
              foraDoMes && "opacity-50"
            )}
          >
            <span className={cn("inline-flex h-5 w-5 items-center justify-center rounded-full text-xs", hoje ? "bg-primary text-primary-fg" : "text-fg")}>
              {dia.getDate()}
            </span>
            <div className="flex flex-wrap gap-0.5 sm:hidden" aria-hidden="true">
              {eventosDoDia.slice(0, 6).map((evento) => {
                const cor = evento.track ? corDaTrilha(evento.track.color) : null;
                return (
                  <span
                    key={evento.id}
                    className={cn("h-1.5 w-1.5 rounded-full", cor ? cor.bg : "bg-fg-subtle", evento.concluido && "opacity-50")}
                  />
                );
              })}
            </div>
            <div className="hidden space-y-0.5 sm:block">
              {eventosDoDia.slice(0, 3).map((evento) => {
                const cor = evento.track ? corDaTrilha(evento.track.color) : null;
                return (
                  <span
                    key={evento.id}
                    className={cn(
                      "block truncate rounded px-1 py-0.5 text-[10px]",
                      cor ? cor.chip : "bg-bg-subtle text-fg-muted",
                      evento.concluido && "opacity-60 line-through"
                    )}
                  >
                    {evento.title}
                  </span>
                );
              })}
              {eventosDoDia.length > 3 ? (
                <span className="block text-[10px] text-fg-subtle">+{eventosDoDia.length - 3} mais</span>
              ) : null}
            </div>
          </button>
        );
      })}
    </div>
  );
}
