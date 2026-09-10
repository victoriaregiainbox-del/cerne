"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { ErrorText } from "@/components/ui/input";
import { refazerCadernoDeErrosAction } from "@/lib/quizzes/actions";

export function RefazerErrosBotao({ trackId }: { trackId: string }) {
  const router = useRouter();
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function refazer() {
    setEnviando(true);
    setErro(null);
    try {
      const quiz = await refazerCadernoDeErrosAction(trackId);
      router.push(`/simulados/${quiz.id}`);
    } catch (erroCapturado) {
      setErro(erroCapturado instanceof Error ? erroCapturado.message : "Não foi possível refazer os erros.");
      setEnviando(false);
    }
  }

  return (
    <div className="space-y-1.5">
      <Button variante="secundaria" onClick={refazer} disabled={enviando}>
        {enviando ? "Preparando..." : "Refazer só os erros"}
      </Button>
      {erro ? <ErrorText>{erro}</ErrorText> : null}
    </div>
  );
}
