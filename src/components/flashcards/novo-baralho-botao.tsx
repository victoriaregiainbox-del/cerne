"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Plus } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Dialog, DialogTrigger, DialogContent } from "@/components/ui/dialog";
import { criarBaralhoAction } from "@/lib/flashcards/actions";

export function NovoBaralhoBotao({
  trackId,
  modulos,
}: {
  trackId: string;
  modulos: { id: string; title: string }[];
}) {
  const router = useRouter();
  const [aberto, setAberto] = useState(false);
  const [titulo, setTitulo] = useState("");
  const [moduleId, setModuleId] = useState("");
  const [salvando, setSalvando] = useState(false);

  async function criar() {
    if (!titulo.trim()) return;
    setSalvando(true);
    try {
      await criarBaralhoAction(trackId, { titulo: titulo.trim(), moduleId: moduleId || undefined });
      setTitulo("");
      setModuleId("");
      setAberto(false);
      router.refresh();
    } finally {
      setSalvando(false);
    }
  }

  return (
    <Dialog open={aberto} onOpenChange={setAberto}>
      <DialogTrigger asChild>
        <Button variante="secundaria">
          <Plus className="h-4 w-4" /> Novo baralho
        </Button>
      </DialogTrigger>
      <DialogContent titulo="Novo baralho">
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="titulo-baralho">Nome do baralho</Label>
            <Input
              id="titulo-baralho"
              autoFocus
              value={titulo}
              onChange={(event) => setTitulo(event.target.value)}
            />
          </div>

          {modulos.length > 0 ? (
            <div className="space-y-1.5">
              <Label htmlFor="modulo-baralho">Vincular a um módulo (opcional)</Label>
              <select
                id="modulo-baralho"
                value={moduleId}
                onChange={(event) => setModuleId(event.target.value)}
                className="w-full rounded-lg border border-border-strong bg-surface px-3 py-2 text-sm text-fg outline-none focus:border-primary"
              >
                <option value="">Nenhum módulo específico</option>
                {modulos.map((modulo) => (
                  <option key={modulo.id} value={modulo.id}>
                    {modulo.title}
                  </option>
                ))}
              </select>
            </div>
          ) : null}

          <div className="flex justify-end gap-2">
            <Button variante="secundaria" onClick={() => setAberto(false)} disabled={salvando}>
              Cancelar
            </Button>
            <Button onClick={criar} disabled={salvando}>
              {salvando ? "Criando..." : "Criar baralho"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
