"use client";

import { useRouter } from "next/navigation";
import { Pencil, Trash2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { QuestaoFormDialog } from "./questao-form-dialog";
import { ROTULO_TIPO_QUESTAO, ROTULO_DIFICULDADE, TOM_DIFICULDADE } from "./rotulos";
import { removerQuestaoAction } from "@/lib/quizzes/actions";

interface QuestaoListaItemProps {
  trackId: string;
  modulos: { id: string; title: string }[];
  questao: {
    id: string;
    moduleId: string | null;
    type: string;
    statement: string;
    options: unknown;
    correctAnswer: unknown;
    explanation: string | null;
    difficulty: string;
    module: { title: string } | null;
  };
}

export function QuestaoListaItem({ trackId, modulos, questao }: QuestaoListaItemProps) {
  const router = useRouter();

  async function remover() {
    if (!window.confirm("Remover esta questão?")) return;
    await removerQuestaoAction(trackId, questao.id);
    router.refresh();
  }

  return (
    <div className="flex items-start justify-between gap-3 rounded-lg border border-border bg-surface p-3">
      <div className="min-w-0 flex-1 space-y-1.5">
        <p className="text-sm text-fg">{questao.statement}</p>
        <div className="flex flex-wrap items-center gap-1.5">
          <Badge tom="neutro">{ROTULO_TIPO_QUESTAO[questao.type] ?? questao.type}</Badge>
          <Badge tom={TOM_DIFICULDADE[questao.difficulty] ?? "neutro"}>
            {ROTULO_DIFICULDADE[questao.difficulty] ?? questao.difficulty}
          </Badge>
          {questao.module ? <Badge tom="info">{questao.module.title}</Badge> : null}
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <QuestaoFormDialog
          trackId={trackId}
          modulos={modulos}
          questaoExistente={questao}
          trigger={
            <button
              type="button"
              className="rounded p-1.5 text-fg-subtle hover:bg-bg-subtle hover:text-fg"
              aria-label="Editar questão"
            >
              <Pencil className="h-4 w-4" />
            </button>
          }
        />
        <button
          type="button"
          onClick={remover}
          className="rounded p-1.5 text-fg-subtle hover:bg-danger-soft-bg hover:text-danger"
          aria-label="Remover questão"
        >
          <Trash2 className="h-4 w-4" />
        </button>
      </div>
    </div>
  );
}
