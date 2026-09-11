"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Cloud, CloudCheck, ExternalLink, Loader2, Trash2 } from "lucide-react";
import type { Material } from "@prisma/client";

import { Badge } from "@/components/ui/badge";
import { Tooltip } from "@/components/ui/tooltip";
import { MaterialIcon, rotuloTipoMaterial } from "@/components/materials/material-icon";
import { enviarMaterialParaDriveAction, removerMaterialAction } from "@/lib/materials/actions";

interface MaterialItemProps {
  material: Material;
  trackId: string;
  driveDisponivel: boolean;
}

export function MaterialItem({ material, trackId, driveDisponivel }: MaterialItemProps) {
  const router = useRouter();
  const [, iniciarTransicao] = useTransition();
  const [enviandoParaDrive, setEnviandoParaDrive] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  function atualizar() {
    iniciarTransicao(() => router.refresh());
  }

  async function remover() {
    if (!window.confirm(`Remover o material "${material.title}"?`)) return;
    await removerMaterialAction(material.id, trackId);
    atualizar();
  }

  async function fazerBackup() {
    setErro(null);
    setEnviandoParaDrive(true);
    try {
      await enviarMaterialParaDriveAction(material.id, trackId);
      atualizar();
    } catch (erroBackup) {
      setErro(erroBackup instanceof Error ? erroBackup.message : "Não foi possível enviar ao Drive.");
    } finally {
      setEnviandoParaDrive(false);
    }
  }

  return (
    <div className="flex flex-col gap-1.5 rounded-lg border border-border bg-surface p-3">
      <div className="flex items-start gap-3">
        <MaterialIcon tipo={material.type} className="mt-0.5 h-4 w-4 shrink-0 text-fg-subtle" />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <p className="truncate font-medium text-fg">{material.title}</p>
            <Badge tom="neutro">{rotuloTipoMaterial(material.type)}</Badge>
          </div>
          {material.description ? <p className="mt-0.5 text-sm text-fg-muted">{material.description}</p> : null}
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <Tooltip conteudo={material.type === "LINK" ? "Abrir link" : "Abrir arquivo"}>
            <a
              href={material.url}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded p-1.5 text-fg-subtle hover:bg-bg-subtle hover:text-fg"
              aria-label={`Abrir ${material.title}`}
            >
              <ExternalLink className="h-4 w-4" />
            </a>
          </Tooltip>

          {material.type !== "LINK" ? (
            material.driveFileId ? (
              <Tooltip conteudo="Já está no backup do Google Drive">
                <span className="flex items-center gap-1 rounded p-1.5 text-success">
                  <CloudCheck className="h-4 w-4" />
                </span>
              </Tooltip>
            ) : driveDisponivel ? (
              <Tooltip conteudo="Fazer backup no Google Drive">
                <button
                  type="button"
                  onClick={fazerBackup}
                  disabled={enviandoParaDrive}
                  className="rounded p-1.5 text-fg-subtle hover:bg-bg-subtle hover:text-fg disabled:cursor-not-allowed disabled:opacity-60"
                  aria-label={`Fazer backup de ${material.title} no Google Drive`}
                >
                  {enviandoParaDrive ? <Loader2 className="h-4 w-4 animate-spin" /> : <Cloud className="h-4 w-4" />}
                </button>
              </Tooltip>
            ) : (
              <Tooltip conteudo="Ative o backup no Google Drive nas Configurações para usar isso">
                <span className="rounded p-1.5 text-fg-subtle opacity-50">
                  <Cloud className="h-4 w-4" />
                </span>
              </Tooltip>
            )
          ) : null}

          <Tooltip conteudo="Remover material">
            <button
              type="button"
              onClick={remover}
              className="rounded p-1.5 text-fg-subtle hover:bg-danger-soft-bg hover:text-danger"
              aria-label={`Remover ${material.title}`}
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </Tooltip>
        </div>
      </div>

      {erro ? <p className="text-xs text-danger">{erro}</p> : null}
    </div>
  );
}
