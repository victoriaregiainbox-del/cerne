"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { ErrorText } from "@/components/ui/input";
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
      <select
        value={moduleId}
        onChange={(event) => setModuleId(event.target.value)}
        className="rounded-lg border border-border-strong bg-surface px-3 py-2 text-sm text-fg outline-none focus:border-primary"
      >
        {modulos.map((modulo) => (
          <option key={modulo.id} value={modulo.id}>
            {modulo.title}
          </option>
        ))}
      </select>
      <Button variante="secundaria" onClick={gerar} disabled={gerando}>
        {gerando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
        Gerar questões com IA
      </Button>
      {erro ? <ErrorText>{erro}</ErrorText> : null}
    </div>
  );
}
