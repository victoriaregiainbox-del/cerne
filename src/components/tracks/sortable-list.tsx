"use client";

import { useId, type ReactNode } from "react";
import {
  DndContext,
  closestCenter,
  PointerSensor,
  KeyboardSensor,
  useSensor,
  useSensors,
  type DragEndEvent,
} from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
  useSortable,
  sortableKeyboardCoordinates,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { GripVertical } from "lucide-react";

import { cn } from "@/lib/cn";

// Wrapper fino em volta do dnd-kit: cada lista de irmãos (eixos de uma
// trilha, módulos de um eixo, tópicos de um módulo) usa um destes,
// isolados uns dos outros — arrastar só reordena dentro da própria lista,
// nunca move um item para outro pai.
export function SortableList({
  ids,
  onReorder,
  children,
  className,
}: {
  ids: string[];
  onReorder: (novaOrdem: string[]) => void;
  children: ReactNode;
  className?: string;
}) {
  // id estável: sem ele o dnd-kit gera um contador global que difere entre o
  // servidor e o navegador (aviso de hidratação em aria-describedby).
  const idDoContexto = useId();
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  function handleDragEnd(event: DragEndEvent) {
    const { active, over } = event;
    if (!over || active.id === over.id) return;

    const indiceAntigo = ids.indexOf(String(active.id));
    const indiceNovo = ids.indexOf(String(over.id));
    if (indiceAntigo === -1 || indiceNovo === -1) return;

    const novaOrdem = [...ids];
    novaOrdem.splice(indiceAntigo, 1);
    novaOrdem.splice(indiceNovo, 0, String(active.id));
    onReorder(novaOrdem);
  }

  return (
    <DndContext id={idDoContexto} sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
      <SortableContext items={ids} strategy={verticalListSortingStrategy}>
        <div className={className}>{children}</div>
      </SortableContext>
    </DndContext>
  );
}

export function ItemArrastavel({
  id,
  children,
  className,
}: {
  id: string;
  children: (props: { alcaDeArrasto: ReactNode }) => ReactNode;
  className?: string;
}) {
  const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  const alcaDeArrasto = (
    <button
      type="button"
      {...attributes}
      {...listeners}
      className="cursor-grab touch-none rounded p-1 text-fg-subtle hover:bg-bg-subtle active:cursor-grabbing"
      aria-label="Arrastar para reordenar"
    >
      <GripVertical className="h-4 w-4" />
    </button>
  );

  return (
    <div
      ref={setNodeRef}
      style={style}
      className={cn(isDragging && "opacity-50", className)}
    >
      {children({ alcaDeArrasto })}
    </div>
  );
}
