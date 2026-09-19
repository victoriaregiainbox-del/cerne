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
      className="inline-flex items-center gap-0.5 rounded-lg border border-border bg-surface p-0.5"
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
            // focus-visible:outline-none + ring-inset (não o :focus-visible
            // global do app, que desenha um contorno pra FORA do elemento):
            // num grupo compacto como este, o anel saindo 2px pra fora de um
            // botão de 32px quase encostado nos vizinhos furava a borda
            // arredondada do próprio grupo — bug real visto ao testar
            // navegação por teclado (Tab). O anel por dentro (ring-inset)
            // sempre cabe dentro do botão, não importa o quão apertado o
            // grupo seja.
            className={`flex h-8 w-8 items-center justify-center rounded-md transition-colors duration-[var(--animate-duration-fast)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-inset ${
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
