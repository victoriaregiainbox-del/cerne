"use client";

import { useState } from "react";
import { Plus, Target, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { EmptyState } from "@/components/ui/empty-state";
import { Dialog, DialogTrigger, DialogContent } from "@/components/ui/dialog";
import { Input, Label, ErrorText } from "@/components/ui/input";
import { SELECT_VAZIO, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { corDaTrilha } from "@/components/tracks/track-badge-color";
import { criarMetaAction, listarMetasAction, removerMetaAction } from "@/lib/planning/actions";
import { ROTULO_METRICA_META, ROTULO_PERIODO_META, formatarValorMeta } from "@/components/planning/rotulos";
import type { MetaComProgresso } from "@/components/planning/tipos";

interface Trilha {
  id: string;
  title: string;
  color: string;
}

function inicioEFimDoPeriodo(period: "DIARIA" | "SEMANAL" | "MENSAL"): { startDate: Date; endDate: Date } {
  const agora = new Date();
  if (period === "DIARIA") {
    const start = new Date(agora);
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);
    return { startDate: start, endDate: end };
  }
  if (period === "SEMANAL") {
    const start = new Date(agora);
    start.setHours(0, 0, 0, 0);
    start.setDate(start.getDate() - start.getDay());
    const end = new Date(start);
    end.setDate(end.getDate() + 7);
    return { startDate: start, endDate: end };
  }
  const start = new Date(agora.getFullYear(), agora.getMonth(), 1);
  const end = new Date(agora.getFullYear(), agora.getMonth() + 1, 1);
  return { startDate: start, endDate: end };
}

export function MetasClient({ metasIniciais, trilhas }: { metasIniciais: MetaComProgresso[]; trilhas: Trilha[] }) {
  const [metas, setMetas] = useState(metasIniciais);

  async function remover(goalId: string) {
    if (!window.confirm("Remover esta meta?")) return;
    await removerMetaAction(goalId);
    setMetas((atual) => atual.filter((meta) => meta.id !== goalId));
  }

  async function recarregar() {
    setMetas(await listarMetasAction());
  }

  return (
    <div className="space-y-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-fg">Metas</h1>
          <p className="text-sm text-fg-muted">Metas diárias, semanais e mensais de tempo, tópicos ou questões.</p>
        </div>
        <NovaMetaDialog trilhas={trilhas} onCriada={recarregar} />
      </div>

      {metas.length === 0 ? (
        <EmptyState
          icone={<Target />}
          titulo="Nenhuma meta ainda"
          descricao="Crie uma meta para acompanhar seu progresso de estudo em números."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2">
          {metas.map((meta) => {
            const cor = meta.track ? corDaTrilha(meta.track.color) : null;
            const percentual = meta.targetValue > 0 ? Math.round((meta.achievedValue / meta.targetValue) * 100) : 0;
            const atingida = meta.achievedValue >= meta.targetValue;

            return (
              <Card key={meta.id} className="space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <Badge tom="primario">{ROTULO_PERIODO_META[meta.period]}</Badge>
                      <Badge tom="neutro">{ROTULO_METRICA_META[meta.metric]}</Badge>
                      {atingida ? <Badge tom="sucesso">Concluída</Badge> : null}
                    </div>
                    {meta.track ? (
                      <span className={`inline-flex items-center gap-1.5 text-xs font-medium ${cor?.text ?? ""}`}>
                        <span className={`h-1.5 w-1.5 rounded-full ${cor?.bg ?? ""}`} /> {meta.track.title}
                      </span>
                    ) : (
                      <span className="text-xs text-fg-subtle">Todas as trilhas</span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={() => remover(meta.id)}
                    className="rounded p-1 text-fg-subtle hover:bg-danger-soft-bg hover:text-danger"
                    aria-label="Remover meta"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>

                <div className="space-y-1.5">
                  <Progress valor={percentual} rotulo={`Progresso da meta de ${ROTULO_METRICA_META[meta.metric].toLowerCase()}`} />
                  <p className="text-xs text-fg-subtle">
                    {formatarValorMeta(meta.metric, meta.achievedValue)} de {formatarValorMeta(meta.metric, meta.targetValue)}
                  </p>
                </div>

                <p className="text-xs text-fg-subtle">
                  {new Date(meta.startDate).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })} até{" "}
                  {new Date(meta.endDate).toLocaleDateString("pt-BR", { day: "2-digit", month: "short" })}
                </p>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

function NovaMetaDialog({ trilhas, onCriada }: { trilhas: Trilha[]; onCriada: () => void | Promise<void> }) {
  const [aberto, setAberto] = useState(false);
  const [trackId, setTrackId] = useState("");
  const [period, setPeriod] = useState<"DIARIA" | "SEMANAL" | "MENSAL">("SEMANAL");
  const [metric, setMetric] = useState<"TEMPO_MINUTOS" | "TOPICOS" | "QUESTOES">("TEMPO_MINUTOS");
  const [targetValue, setTargetValue] = useState(300);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function criar() {
    setErro(null);
    setSalvando(true);
    try {
      const { startDate, endDate } = inicioEFimDoPeriodo(period);
      await criarMetaAction({
        trackId: trackId || undefined,
        period,
        metric,
        targetValue,
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
      });
      await onCriada();
      setAberto(false);
    } catch (erroCapturado) {
      setErro(erroCapturado instanceof Error ? erroCapturado.message : "Não foi possível criar a meta.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <Dialog open={aberto} onOpenChange={setAberto}>
      <DialogTrigger asChild>
        <Button>
          <Plus className="h-4 w-4" /> Nova meta
        </Button>
      </DialogTrigger>
      <DialogContent titulo="Nova meta">
        <div className="space-y-4">
          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="meta-periodo">Período</Label>
              <Select value={period} onValueChange={(valor) => setPeriod(valor as typeof period)}>
                <SelectTrigger id="meta-periodo">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="DIARIA">Diária</SelectItem>
                  <SelectItem value="SEMANAL">Semanal</SelectItem>
                  <SelectItem value="MENSAL">Mensal</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="meta-metrica">Métrica</Label>
              <Select value={metric} onValueChange={(valor) => setMetric(valor as typeof metric)}>
                <SelectTrigger id="meta-metrica">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="TEMPO_MINUTOS">Tempo de estudo</SelectItem>
                  <SelectItem value="TOPICOS">Tópicos concluídos</SelectItem>
                  <SelectItem value="QUESTOES">Questões respondidas</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="meta-valor">
              {metric === "TEMPO_MINUTOS" ? "Meta em minutos" : metric === "TOPICOS" ? "Meta em tópicos" : "Meta em questões"}
            </Label>
            <Input
              id="meta-valor"
              type="number"
              min={1}
              value={targetValue}
              onChange={(event) => setTargetValue(Number(event.target.value))}
            />
          </div>

          {trilhas.length > 0 ? (
            <div className="space-y-1.5">
              <Label htmlFor="meta-trilha">Trilha (opcional)</Label>
              <Select
                value={trackId || SELECT_VAZIO}
                onValueChange={(valor) => setTrackId(valor === SELECT_VAZIO ? "" : valor)}
              >
                <SelectTrigger id="meta-trilha">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={SELECT_VAZIO}>Todas as trilhas</SelectItem>
                  {trilhas.map((trilha) => (
                    <SelectItem key={trilha.id} value={trilha.id}>
                      {trilha.title}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          ) : null}

          {erro ? <ErrorText>{erro}</ErrorText> : null}

          <div className="flex justify-end gap-2">
            <Button variante="secundaria" onClick={() => setAberto(false)} disabled={salvando}>
              Cancelar
            </Button>
            <Button onClick={criar} disabled={salvando}>
              {salvando ? "Criando..." : "Criar meta"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
