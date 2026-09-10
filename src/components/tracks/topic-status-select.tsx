"use client";

import { Circle, BookOpen, CheckCircle2, RotateCcw, Award } from "lucide-react";

import { cn } from "@/lib/cn";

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
      <select
        value={value}
        disabled={disabled}
        onChange={(event) => onChange(event.target.value as TopicStatus)}
        aria-label="Status do tópico"
        className="rounded-md border border-border-strong bg-surface py-1 pl-2 pr-6 text-xs font-medium text-inherit outline-none focus:border-primary"
      >
        {OPCOES.map((opcao) => (
          <option key={opcao.valor} value={opcao.valor} className="text-fg">
            {opcao.rotulo}
          </option>
        ))}
      </select>
    </div>
  );
}
