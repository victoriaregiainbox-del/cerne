import { redirect, notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, FolderOpen } from "lucide-react";

import { auth } from "@/lib/auth/auth";
import { obterTrilhaCompleta, ErroPermissao } from "@/lib/tracks/service";
import { obterStatusIntegracao } from "@/lib/google/service";
import { EmptyState } from "@/components/ui/empty-state";
import { MaterialItem } from "@/components/materials/material-item";
import { AddMaterialForm } from "@/components/materials/add-material-form";

async function buscarTrilha(userId: string, trackId: string) {
  try {
    return await obterTrilhaCompleta(userId, trackId);
  } catch (erro) {
    if (erro instanceof ErroPermissao) return null;
    throw erro;
  }
}

export default async function MateriaisDaTrilhaPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user?.id) redirect("/entrar");

  const [trilha, statusGoogle] = await Promise.all([
    buscarTrilha(session.user.id, id),
    obterStatusIntegracao(session.user.id),
  ]);
  if (!trilha) notFound();

  const modulos = trilha.axes.flatMap((eixo) =>
    eixo.modules.map((modulo) => ({ eixoTitulo: eixo.title, modulo }))
  );

  return (
    <main className="mx-auto w-full max-w-4xl flex-1 px-4 py-6 sm:py-10 sm:px-6">
      <Link
        href={`/trilhas/${trilha.id}`}
        className="mb-4 inline-flex items-center gap-1.5 text-sm font-medium text-fg-muted hover:text-fg"
      >
        <ArrowLeft className="h-4 w-4" /> Voltar para {trilha.title}
      </Link>

      <div className="mb-6 flex items-center gap-2.5">
        <FolderOpen className="h-6 w-6 text-fg-muted" />
        <h1 className="break-words text-2xl font-semibold text-fg">Materiais de {trilha.title}</h1>
      </div>

      <div className="mb-6 space-y-3 rounded-xl border border-border bg-surface p-4">
        <div>
          <p className="font-medium text-fg">Materiais gerais do curso</p>
          <p className="text-sm text-fg-muted">Vale para a trilha inteira, sem estar preso a um módulo específico.</p>
        </div>

        {trilha.materials.length > 0 ? (
          <div className="space-y-2">
            {trilha.materials.map((material) => (
              <MaterialItem
                key={material.id}
                material={material}
                trackId={trilha.id}
                driveDisponivel={statusGoogle.driveEnabled}
              />
            ))}
          </div>
        ) : (
          <p className="text-sm text-fg-muted">Nenhum material geral cadastrado ainda.</p>
        )}

        <AddMaterialForm alvo={{ trackId: trilha.id }} />
      </div>

      {modulos.length === 0 ? (
        <EmptyState
          icone={<FolderOpen />}
          titulo="Esta trilha ainda não tem módulos"
          descricao="Materiais de um módulo específico aparecem aqui depois que a trilha tiver eixos e módulos — o material geral do curso acima não depende disso."
        />
      ) : (
        <div className="space-y-5">
          {modulos.map(({ eixoTitulo, modulo }) => (
            <div key={modulo.id} className="space-y-3 rounded-xl border border-border bg-surface p-4">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-fg-subtle">{eixoTitulo}</p>
                <p className="font-medium text-fg">{modulo.title}</p>
              </div>

              {modulo.materials.length > 0 ? (
                <div className="space-y-2">
                  {modulo.materials.map((material) => (
                    <MaterialItem
                      key={material.id}
                      material={material}
                      trackId={trilha.id}
                      driveDisponivel={statusGoogle.driveEnabled}
                    />
                  ))}
                </div>
              ) : (
                <p className="text-sm text-fg-muted">Nenhum material cadastrado neste módulo ainda.</p>
              )}

              <AddMaterialForm alvo={{ moduleId: modulo.id }} />
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
