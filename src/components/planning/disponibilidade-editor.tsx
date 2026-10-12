"use client";

import { Plus, Trash2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input, Label, HelperText } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DIAS_DA_SEMANA_COMPLETOS, formatarHorario, minutosParaHorario } from "@/components/planning/rotulos";

export interface FaixaEditavel {
  weekday: number;
  startMinute: number;
  endMinute: number;
}

// Editor de disponibilidade semanal: uma lista de faixas (dia da semana +
// horário de início/fim). Usado dentro do diálogo de gerar cronograma, onde
// a pessoa confirma ou ajusta seus horários livres antes de gerar.
export function DisponibilidadeEditor({
  faixas,
  onChange,
  horasSemanais,
  onChangeHorasSemanais,
}: {
  faixas: FaixaEditavel[];
  onChange: (faixas: FaixaEditavel[]) => void;
  horasSemanais: number | "";
  onChangeHorasSemanais: (valor: number | "") => void;
}) {
  function adicionarFaixa() {
    onChange([...faixas, { weekday: 1, startMinute: 19 * 60, endMinute: 21 * 60 }]);
  }

  function atualizarFaixa(indice: number, dados: Partial<FaixaEditavel>) {
    onChange(faixas.map((faixa, i) => (i === indice ? { ...faixa, ...dados } : faixa)));
  }

  function removerFaixa(indice: number) {
    onChange(faixas.filter((_, i) => i !== indice));
  }

  return (
    <div className="space-y-3">
      <div className="space-y-1.5">
        <Label htmlFor="horas-semanais">Limite de horas por semana (opcional)</Label>
        <Input
          id="horas-semanais"
          type="number"
          min={0}
          max={168}
          placeholder="Sem limite — usa toda a disponibilidade"
          value={horasSemanais}
          onChange={(event) =>
            onChangeHorasSemanais(event.target.value === "" ? "" : Number(event.target.value))
          }
          className="sm:max-w-[220px]"
        />
      </div>

      <div className="space-y-2">
        <Label>Horários livres na semana</Label>
        {faixas.length === 0 ? (
          <HelperText>Nenhum horário declarado ainda — adicione ao menos um para gerar o cronograma.</HelperText>
        ) : null}

        <div className="space-y-2">
          {faixas.map((faixa, indice) => (
            <div key={indice} className="flex flex-wrap items-center gap-2 rounded-lg border border-border bg-bg-subtle p-2">
              <Select
                value={String(faixa.weekday)}
                onValueChange={(valor) => atualizarFaixa(indice, { weekday: Number(valor) })}
              >
                <SelectTrigger className="w-full sm:w-auto" aria-label="Dia da semana">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {DIAS_DA_SEMANA_COMPLETOS.map((rotulo, weekday) => (
                    <SelectItem key={weekday} value={String(weekday)}>
                      {rotulo}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>

              <input
                type="time"
                value={formatarHorario(faixa.startMinute)}
                onChange={(event) => atualizarFaixa(indice, { startMinute: minutosParaHorario(event.target.value) })}
                aria-label="Horário de início"
                className="min-w-0 flex-1 rounded-md border border-border-strong bg-surface px-2 py-1.5 text-sm text-fg outline-none focus:border-primary sm:flex-none"
              />
              <span className="text-sm text-fg-subtle">até</span>
              <input
                type="time"
                value={formatarHorario(faixa.endMinute)}
                onChange={(event) => atualizarFaixa(indice, { endMinute: minutosParaHorario(event.target.value) })}
                aria-label="Horário de fim"
                className="min-w-0 flex-1 rounded-md border border-border-strong bg-surface px-2 py-1.5 text-sm text-fg outline-none focus:border-primary sm:flex-none"
              />

              <button
                type="button"
                onClick={() => removerFaixa(indice)}
                className="ml-auto rounded p-1.5 text-fg-subtle hover:bg-danger-soft-bg hover:text-danger"
                aria-label="Remover esta faixa de horário"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          ))}
        </div>

        <Button variante="fantasma" tamanho="sm" onClick={adicionarFaixa}>
          <Plus className="h-4 w-4" /> Adicionar horário
        </Button>
      </div>
    </div>
  );
}
