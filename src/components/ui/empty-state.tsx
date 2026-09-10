import type { ReactNode } from "react";

interface EmptyStateProps {
  icone: ReactNode;
  titulo: string;
  descricao: string;
  acao?: ReactNode;
}

// Todo estado vazio do Cerne explica o que fazer a seguir — nunca só "nada
// por aqui ainda".
export function EmptyState({ icone, titulo, descricao, acao }: EmptyStateProps) {
  return (
    <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border-strong bg-bg-subtle px-6 py-12 text-center">
      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-surface text-fg-muted [&_svg]:h-6 [&_svg]:w-6">
        {icone}
      </div>
      <div className="space-y-1">
        <p className="font-medium text-fg">{titulo}</p>
        <p className="max-w-sm text-sm text-fg-muted">{descricao}</p>
      </div>
      {acao}
    </div>
  );
}
