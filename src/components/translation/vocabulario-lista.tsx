"use client";

import { useState, useTransition } from "react";
import type { VocabularyEntry } from "@prisma/client";
import { Volume2, Trash2 } from "lucide-react";

import { Card } from "@/components/ui/card";
import { falarEmIngles } from "@/lib/translation/client";
import { removerPalavraVocabularioAction } from "@/lib/vocabulary/actions";

export function VocabularioLista({ entradas }: { entradas: VocabularyEntry[] }) {
  const [lista, setLista] = useState(entradas);
  const [, iniciarTransicao] = useTransition();

  function remover(id: string) {
    setLista((atual) => atual.filter((entrada) => entrada.id !== id));
    iniciarTransicao(() => {
      removerPalavraVocabularioAction(id).catch(() => {
        // Se falhar no servidor, o "revalidatePath" da action não vai refletir
        // a remoção — a próxima navegação corrige a lista automaticamente.
      });
    });
  }

  return (
    <ul className="space-y-2">
      {lista.map((entrada) => (
        <li key={entrada.id}>
          <Card className="flex items-start justify-between gap-3 py-3">
            <div className="min-w-0">
              <p className="font-medium text-fg">
                {entrada.word} <span className="text-fg-subtle">→</span> {entrada.translation}
              </p>
              {entrada.sentence ? <p className="mt-0.5 truncate text-xs text-fg-subtle">{entrada.sentence}</p> : null}
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => falarEmIngles(entrada.word)}
                aria-label={`Ouvir pronúncia de ${entrada.word}`}
                title="Ouvir pronúncia"
                className="rounded-md p-1.5 text-fg-muted hover:bg-bg-subtle hover:text-fg"
              >
                <Volume2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => remover(entrada.id)}
                aria-label={`Remover ${entrada.word} do vocabulário`}
                title="Remover"
                className="rounded-md p-1.5 text-fg-muted hover:bg-danger-soft-bg hover:text-danger-soft-fg"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </Card>
        </li>
      ))}
    </ul>
  );
}
