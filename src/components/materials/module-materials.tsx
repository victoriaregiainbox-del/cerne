"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import type { Material } from "@prisma/client";

import { AddMaterialForm } from "@/components/materials/add-material-form";
import { MaterialItem } from "@/components/materials/material-item";

interface ModuleMaterialsProps {
  moduleId: string;
  trackId: string;
  materiais: Material[];
  driveDisponivel: boolean;
}

// Seção colapsável de materiais dentro de um módulo, no mesmo padrão visual
// do "Ver objetivos, critério de domínio e glossário" (DetalhesModulo,
// definido em track-tree.tsx) — um botão de texto que expande num painel.
export function ModuleMaterials({ moduleId, trackId, materiais, driveDisponivel }: ModuleMaterialsProps) {
  const [aberto, setAberto] = useState(false);
  const router = useRouter();

  if (!aberto) {
    return (
      <button
        type="button"
        onClick={() => setAberto(true)}
        className="block py-1 text-xs font-medium text-fg-muted hover:text-fg hover:underline"
      >
        {materiais.length > 0 ? `Ver materiais (${materiais.length})` : "Adicionar materiais"}
      </button>
    );
  }

  return (
    <div className="space-y-3 rounded-lg border border-border bg-surface p-3">
      <div className="flex items-center justify-between">
        <p className="text-sm font-medium text-fg">Materiais</p>
        <button
          type="button"
          onClick={() => setAberto(false)}
          className="text-xs font-medium text-fg-muted hover:underline"
        >
          Recolher
        </button>
      </div>

      {materiais.length > 0 ? (
        <div className="space-y-2">
          {materiais.map((material) => (
            <MaterialItem key={material.id} material={material} trackId={trackId} driveDisponivel={driveDisponivel} />
          ))}
        </div>
      ) : (
        <p className="text-sm text-fg-muted">Nenhum material cadastrado neste módulo ainda.</p>
      )}

      <AddMaterialForm alvo={{ moduleId }} onCriado={() => router.refresh()} />
    </div>
  );
}
