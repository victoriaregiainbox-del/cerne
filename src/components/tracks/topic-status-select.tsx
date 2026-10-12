"use client";

import { Circle, BookOpen, CheckCircle2, RotateCcw, Award } from "lucide-react";

import { cn } from "@/lib/cn";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

export type TopicStatus = "NAO_INICIADO" | "ESTUDANDO" | "CONCLUIDO" | "PRECISA_REVISAR" | "DOMINADO";

const OPCOES: { valor: TopicStatus; rotulo: string; Icone: typeof Circle; classe: string }[] = [
  { valor: "NAO_INICIADO", rotulo: "Não iniciado", Icone: Circle, classe: "text-fg-subtle" },
  { valor: "ESTUDANDO", rotulo: "Estudando", Icone: BookOpen, classe: "text-info" },
  { valor: "CONCLUIDO", rotulo: "Concluído", Icone: CheckCircle2, classe: "text-success" },
  { valor: "PRECISA_REVISAR", rotulo: "Precisa revisar", Icone: RotateCcw, classe: "text-warning" },
  { valor: "DOMINADO", rotulo: "Dominado", Icone: Award, classe: "text-primary" },
];

export function TopicStatusSelect({
  value,
  onChange,
  disabled,
}: {
  value: TopicStatus;
  onChange: (valor: TopicStatus) => void;
  disabled?: boolean;
}) {
  const atual = OPCOES.find((o) => o.valor === value) ?? OPCOES[0];
  const IconeAtual = atual.Icone;

  return (
    <div className={cn("inline-flex items-center gap-1.5", atual.classe)}>
      <IconeAtual className="h-4 w-4 shrink-0" />
      <Select value={value} disabled={disabled} onValueChange={(valor) => onChange(valor as TopicStatus)}>
        <SelectTrigger
          className="h-auto min-h-0 w-auto gap-1 rounded-md border-border-strong py-1 pl-2 pr-1.5 text-xs font-medium text-inherit"
          aria-label="Status do tópico"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {OPCOES.map((opcao) => (
            <SelectItem key={opcao.valor} value={opcao.valor}>
              <span className={cn("inline-flex items-center gap-1.5", opcao.classe)}>
                <opcao.Icone className="h-3.5 w-3.5 shrink-0" />
                {opcao.rotulo}
              </span>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}
