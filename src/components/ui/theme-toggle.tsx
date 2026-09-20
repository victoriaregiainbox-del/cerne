"use client";

import { Sun, Moon, Monitor } from "lucide-react";

import { useTheme, type ThemePreference } from "@/components/providers/theme-provider";

const OPCOES: { valor: ThemePreference; rotulo: string; Icone: typeof Sun }[] = [
  { valor: "claro", rotulo: "Claro", Icone: Sun },
  { valor: "escuro", rotulo: "Escuro", Icone: Moon },
  { valor: "sistema", rotulo: "Sistema", Icone: Monitor },
];

export function ThemeToggle() {
  const { preferencia, definirPreferencia } = useTheme();

  return (
    <div
      role="radiogroup"
      aria-label="Tema da interface"
      className="inline-flex items-center gap-0.5 rounded-full border border-border bg-surface p-0.5"
    >
      {OPCOES.map(({ valor, rotulo, Icone }) => {
        const ativo = preferencia === valor;
        return (
          <button
            key={valor}
            type="button"
            role="radio"
            aria-checked={ativo}
            aria-label={rotulo}
            title={rotulo}
            onClick={() => definirPreferencia(valor)}
            className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors duration-[var(--animate-duration-fast)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset ${
              ativo
                ? "bg-primary text-primary-fg"
                : "text-fg-muted hover:bg-bg-subtle hover:text-fg"
            }`}
          >
            <Icone className="h-4 w-4" strokeWidth={2} />
          </button>
        );
      })}
    </div>
  );
}
