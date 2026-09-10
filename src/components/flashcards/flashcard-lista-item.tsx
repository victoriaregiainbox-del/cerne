"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Trash2, ChevronDown, ChevronRight } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { FlashcardFace } from "./flashcard-face";
import { removerFlashcardAction } from "@/lib/flashcards/actions";

const ROTULO_TIPO: Record<string, string> = {
  BASICO: "Básico",
  CLOZE: "Lacuna",
  IMAGEM: "Imagem",
  CODIGO: "Código",
};

interface FlashcardListaItemProps {
  trackId: string;
  deckId: string;
  flashcard: {
    id: string;
    type: string;
    front: string;
    back: string;
    codeLanguage: string | null;
    imageUrl: string | null;
    reviewCards: { due: Date; state: string; reps: number; lapses: number }[];
  };
}

export function FlashcardListaItem({ trackId, deckId, flashcard }: FlashcardListaItemProps) {
  const router = useRouter();
  const [expandido, setExpandido] = useState(false);
  const cartao = flashcard.reviewCards[0];

  async function remover() {
    if (!window.confirm("Remover este flashcard?")) return;
    await removerFlashcardAction(trackId, deckId, flashcard.id);
    router.refresh();
  }

  return (
    <div className="rounded-lg border border-border bg-surface p-3">
      <div className="flex items-center gap-2">
        <button type="button" onClick={() => setExpandido((v) => !v)} className="text-fg-muted">
          {expandido ? <ChevronDown className="h-4 w-4" /> : <ChevronRight className="h-4 w-4" />}
        </button>
        <span className="flex-1 truncate text-sm text-fg">{flashcard.front}</span>
        <Badge tom="neutro">{ROTULO_TIPO[flashcard.type] ?? flashcard.type}</Badge>
        {cartao ? (
          <span className="text-xs text-fg-subtle">
            {cartao.reps === 0 ? "Novo" : `Próxima: ${cartao.due.toLocaleDateString("pt-BR")}`}
          </span>
        ) : null}
        <button
          type="button"
          onClick={remover}
          className="rounded p-1 text-fg-subtle hover:bg-danger-soft-bg hover:text-danger"
          aria-label="Remover flashcard"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>

      {expandido ? (
        <div className="ml-6 mt-3 grid grid-cols-1 gap-3 border-l border-border pl-4 sm:grid-cols-2">
          <div>
            <p className="mb-1 text-xs font-medium text-fg-subtle">Frente</p>
            <FlashcardFace
              tipo={flashcard.type as never}
              frente={flashcard.front}
              verso={flashcard.back}
              linguagemCodigo={flashcard.codeLanguage}
              urlImagem={flashcard.imageUrl}
              ladoMostrado="frente"
            />
          </div>
          <div>
            <p className="mb-1 text-xs font-medium text-fg-subtle">Verso</p>
            <FlashcardFace
              tipo={flashcard.type as never}
              frente={flashcard.front}
              verso={flashcard.back}
              linguagemCodigo={flashcard.codeLanguage}
              urlImagem={flashcard.imageUrl}
              ladoMostrado="verso"
            />
          </div>
        </div>
      ) : null}
    </div>
  );
}
