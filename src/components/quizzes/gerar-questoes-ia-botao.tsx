"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ErrorText } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { gerarQuestoesComIAAction } from "@/lib/quizzes/actions";

export function GerarQuestoesIaBotao({
  trackId,
  modulos,
}: {
  trackId: string;
  modulos: { id: string; title: string }[];
}) {
  const router = useRouter();
  const [moduleId, setModuleId] = useState(modulos[0]?.id ?? "");
  const [gerando, setGerando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function gerar() {
    if (!moduleId) return;
    setGerando(true);
    setErro(null);
    try {
      await gerarQuestoesComIAAction(trackId, { moduleId });
      router.refresh();
    } catch (erroCapturado) {
      setErro(
        erroCapturado instanceof Error ? erroCapturado.message : "Não foi possível gerar as questões."
      );
    } finally {
      setGerando(false);
    }
  }

  if (modulos.length === 0) return null;

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Select value={moduleId} onValueChange={setModuleId}>
        <SelectTrigger className="w-auto" aria-label="Módulo">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {modulos.map((modulo) => (
            <SelectItem key={modulo.id} value={modulo.id}>
              {modulo.title}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button variante="secundaria" onClick={gerar} disabled={gerando}>
        {gerando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
        Gerar questões com IA
      </Button>
      {erro ? <ErrorText>{erro}</ErrorText> : null}
    </div>
  );
}
