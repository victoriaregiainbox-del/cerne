"use client";

import { useState } from "react";
import { Trash2, CheckCircle2, Circle, Clock } from "lucide-react";

import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { corDaTrilha } from "@/components/tracks/track-badge-color";
import { marcarEventoConcluidoAction, removerEventoAction } from "@/lib/planning/actions";
import type { EventoCalendario } from "@/components/planning/tipos";

export function EventoDetalheDialog({
  evento,
  onFechar,
  onMudou,
}: {
  evento: EventoCalendario;
  onFechar: () => void;
  onMudou: () => void;
}) {
  const [salvando, setSalvando] = useState(false);
  // Fixado na montagem para não chamar Date.now() durante a renderização.
  const [agora] = useState(() => Date.now());
  const cor = evento.track ? corDaTrilha(evento.track.color) : null;

  async function alternarConcluido() {
    setSalvando(true);
    try {
      await marcarEventoConcluidoAction(evento.id, { concluido: !evento.concluido });
      onMudou();
      onFechar();
    } finally {
      setSalvando(false);
    }
  }

  async function remover() {
    if (!window.confirm(`Remover o bloco "${evento.title}" do calendário?`)) return;
    setSalvando(true);
    try {
      await removerEventoAction(evento.id);
      onMudou();
      onFechar();
    } finally {
      setSalvando(false);
    }
  }

  const inicio = new Date(evento.start);
  const fim = new Date(evento.end);
  const atrasado = !evento.concluido && evento.source === "PORTAL" && fim.getTime() < agora;

  return (
    <Dialog open onOpenChange={(aberto) => !aberto && onFechar()}>
      <DialogContent titulo={evento.title}>
        <div className="space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {evento.track ? (
              <Badge className={cor?.chip}>{evento.track.title}</Badge>
            ) : (
              <Badge tom="neutro">Sem trilha</Badge>
            )}
            {evento.topic ? <Badge tom="neutro">{evento.topic.module.title}</Badge> : null}
            {evento.source === "GOOGLE" ? <Badge tom="info">Google Calendar</Badge> : null}
            {evento.concluido ? (
              <Badge tom="sucesso">Concluído</Badge>
            ) : atrasado ? (
              <Badge tom="aviso">Atrasado</Badge>
            ) : null}
          </div>

          <div className="flex items-center gap-2 text-sm text-fg-muted">
            <Clock className="h-4 w-4" />
            {inicio.toLocaleDateString("pt-BR", { weekday: "long", day: "2-digit", month: "long" })} ·{" "}
            {inicio.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })} às{" "}
            {fim.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}
          </div>

          {evento.topic ? <p className="text-sm text-fg">Tópico: {evento.topic.title}</p> : null}

          <div className="flex flex-wrap justify-end gap-2 pt-2">
            <Button variante="perigo" tamanho="sm" onClick={remover} disabled={salvando}>
              <Trash2 className="h-4 w-4" /> Remover
            </Button>
            {evento.source === "PORTAL" ? (
              <Button variante={evento.concluido ? "secundaria" : "primaria"} tamanho="sm" onClick={alternarConcluido} disabled={salvando}>
                {evento.concluido ? (
                  <>
                    <Circle className="h-4 w-4" /> Marcar como não concluído
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="h-4 w-4" /> Marcar como concluído
                  </>
                )}
              </Button>
            ) : null}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
