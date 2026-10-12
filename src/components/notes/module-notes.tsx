import Link from "next/link";
import { NotebookPen, Plus, StickyNote } from "lucide-react";

import { buttonClasses } from "@/components/ui/button";

export interface AnotacaoDoModulo {
  id: string;
  title: string;
  updatedAt: Date;
  topic: { title: string } | null;
}

interface ModuleNotesProps {
  moduleId: string;
  anotacoes: AnotacaoDoModulo[];
  aberto: boolean;
  onMudarAberto: (aberto: boolean) => void;
}

// Seção de anotações dentro de um módulo (aula), no mesmo padrão visual do
// painel de materiais: um botão de texto que expande num painel. Lista todas
// as anotações daquele módulo — com tópico ou avulsas — e leva direto para
// criar uma nova já vinculada ao módulo.
export function ModuleNotes({ moduleId, anotacoes, aberto, onMudarAberto }: ModuleNotesProps) {
  if (!aberto) {
    return (
      <button
        type="button"
        onClick={() => onMudarAberto(true)}
        className="flex w-fit items-center gap-1.5 py-1 text-xs font-medium text-fg-muted hover:text-fg hover:underline"
      >
        <NotebookPen className="h-3.5 w-3.5" />
        {anotacoes.length > 0 ? `Ver anotações (${anotacoes.length})` : "Adicionar anotações"}
      </button>
    );
  }

  return (
    <div className="space-y-3 rounded-lg border border-border bg-surface p-3">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-fg">Anotações</p>
        <button
          type="button"
          onClick={() => onMudarAberto(false)}
          className="text-xs font-medium text-fg-muted hover:underline"
        >
          Recolher
        </button>
      </div>

      {anotacoes.length > 0 ? (
        <ul className="space-y-1.5">
          {anotacoes.map((anotacao) => (
            <li key={anotacao.id}>
              <Link
                href={`/anotacoes/${anotacao.id}`}
                className="flex items-start gap-2 rounded-md border border-border bg-bg-subtle p-2.5 text-sm transition-colors hover:bg-surface-hover"
              >
                <StickyNote className="mt-0.5 h-4 w-4 shrink-0 text-fg-subtle" />
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-medium text-fg">{anotacao.title}</span>
                  <span className="block text-xs text-fg-subtle">
                    {anotacao.topic ? `${anotacao.topic.title} · ` : ""}
                    Atualizada em {new Date(anotacao.updatedAt).toLocaleDateString("pt-BR")}
                  </span>
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-fg-muted">Nenhuma anotação neste módulo ainda.</p>
      )}

      <Link href={`/anotacoes/nova?moduleId=${moduleId}`} className={buttonClasses("fantasma", "sm")}>
        <Plus className="h-4 w-4" /> Nova anotação neste módulo
      </Link>
    </div>
  );
}
