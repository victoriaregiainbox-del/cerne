"use client";

import { useState } from "react";
import { RefreshCw } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { replanejarAction } from "@/lib/planning/actions";

// Aparece só quando há blocos atrasados. Tom deliberadamente calmo (badge
// "aviso", nunca "perigo") — atrasar não é uma falha, é só reorganizar.
export function ReplanejarButton({
  blocosAtrasados,
  onReplanejado,
}: {
  blocosAtrasados: number;
  onReplanejado: () => void;
}) {
  const [replanejando, setReplanejando] = useState(false);
  const [mensagem, setMensagem] = useState<string | null>(null);

  if (blocosAtrasados === 0 && !mensagem) return null;

  async function replanejar() {
    setReplanejando(true);
    setMensagem(null);
    try {
      const resumo = await replanejarAction({});
      setMensagem(
        resumo.blocosRemanejados > 0
          ? `Pronto — ${resumo.blocosRemanejados} ${resumo.blocosRemanejados === 1 ? "bloco reorganizado" : "blocos reorganizados"} para os próximos horários livres.`
          : (resumo.mensagem ?? "Cronograma em dia.")
      );
      onReplanejado();
    } catch (erroCapturado) {
      setMensagem(erroCapturado instanceof Error ? erroCapturado.message : "Não foi possível replanejar agora.");
    } finally {
      setReplanejando(false);
    }
  }

  return (
    <div className="flex items-center gap-2">
      {blocosAtrasados > 0 && !mensagem ? (
        <>
          <Badge tom="aviso">
            {blocosAtrasados} {blocosAtrasados === 1 ? "bloco atrasado" : "blocos atrasados"}
          </Badge>
          <Button variante="secundaria" tamanho="sm" onClick={replanejar} disabled={replanejando}>
            <RefreshCw className={`h-4 w-4 ${replanejando ? "animate-spin" : ""}`} />
            {replanejando ? "Reorganizando..." : "Replanejar"}
          </Button>
        </>
      ) : null}
      {mensagem ? <Badge tom="info">{mensagem}</Badge> : null}
    </div>
  );
}
