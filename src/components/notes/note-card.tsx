import Link from "next/link";
import { StickyNote } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { extrairTextoPreview } from "@/lib/notes/text-preview";
import type { listarAnotacoes } from "@/lib/notes/service";

type Anotacao = Awaited<ReturnType<typeof listarAnotacoes>>[number];

export function NoteCard({ anotacao }: { anotacao: Anotacao }) {
  const preview = extrairTextoPreview(anotacao.contentJson);
  // Onde a anotação mora: curso › módulo › tópico (o que existir). Anotações
  // só de um módulo ou só de um curso também mostram o contexto.
  const caminho = [
    anotacao.topic?.module.axis.track.title ?? anotacao.track?.title,
    anotacao.topic?.module.title ?? anotacao.module?.title,
    anotacao.topic?.title,
  ].filter(Boolean);

  return (
    <Link
      href={`/anotacoes/${anotacao.id}`}
      className="flex flex-col gap-2 rounded-xl border border-border bg-surface p-4 shadow-sm transition-colors hover:bg-surface-hover"
    >
      <div className="flex items-start gap-2">
        <StickyNote className="mt-0.5 h-4 w-4 shrink-0 text-fg-subtle" />
        <p className="font-medium text-fg">{anotacao.title}</p>
      </div>

      {preview ? <p className="line-clamp-3 text-sm text-fg-muted">{preview}</p> : null}

      {caminho.length > 0 ? <p className="text-xs text-fg-subtle">{caminho.join(" › ")}</p> : null}

      {anotacao.tags.length > 0 ? (
        <div className="flex flex-wrap gap-1.5">
          {anotacao.tags.map((tag) => (
            <Badge key={tag} tom="neutro">
              {tag}
            </Badge>
          ))}
        </div>
      ) : null}

      <p className="mt-auto text-xs text-fg-subtle">
        Atualizado em {new Date(anotacao.updatedAt).toLocaleDateString("pt-BR")}
      </p>
    </Link>
  );
}
