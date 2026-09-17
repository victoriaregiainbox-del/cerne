"use client";

import { useEffect, useState } from "react";
import { Eraser, CheckCircle2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger, DialogContent } from "@/components/ui/dialog";
import { Label, ErrorText } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import {
  contarEventosPorPeriodoAction,
  contarEventosPorTrilhaAction,
  removerEventosPorPeriodoAction,
  removerEventosPorTrilhaAction,
} from "@/lib/planning/actions";

interface Trilha {
  id: string;
  title: string;
}

type Modo = "periodo" | "trilha";

function hojeISO(): string {
  return new Date().toISOString().slice(0, 10);
}

// Limpa o cronograma em massa — por período (qualquer trilha) ou por
// trilha inteira (qualquer data) — nunca os dois filtros combinados, para
// bater exatamente com o que a usuária pediu: "escolher o período OU
// excluir o cronograma de um determinado estudo, mas todos de uma vez".
// Sempre restrito a blocos de origem "PORTAL" (ver service.ts) — nunca
// mexe em algo trazido da própria agenda do Google.
export function LimparCronogramaDialog({ trilhas, onLimpo }: { trilhas: Trilha[]; onLimpo: () => void }) {
  const [aberto, setAberto] = useState(false);
  const [modo, setModo] = useState<Modo>("periodo");
  const [inicio, setInicio] = useState(hojeISO());
  const [fim, setFim] = useState(hojeISO());
  const [trackId, setTrackId] = useState(trilhas[0]?.id ?? "");
  const [contagem, setContagem] = useState<number | null>(null);
  const [contando, setContando] = useState(false);
  const [excluindo, setExcluindo] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [sucesso, setSucesso] = useState<string | null>(null);

  function fechar() {
    setAberto(false);
    setSucesso(null);
    setErro(null);
    setContagem(null);
  }

  useEffect(() => {
    if (!aberto || sucesso) return;

    let cancelado = false;
    // Busca de contagem por Server Action ao trocar filtro — sincroniza com
    // o banco (sistema externo), não é estado derivável durante a
    // renderização, então a regra de "sem setState síncrono em efeito" não
    // se aplica aqui (mesmo padrão de calendario-client.tsx).
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setContando(true);
    setErro(null);

    const consulta =
      modo === "periodo"
        ? contarEventosPorPeriodoAction({
            inicio: new Date(`${inicio}T00:00:00`).toISOString(),
            fim: new Date(`${fim}T23:59:59`).toISOString(),
          })
        : trackId
          ? contarEventosPorTrilhaAction(trackId)
          : Promise.resolve(0);

    consulta
      .then((quantidade) => {
        if (!cancelado) setContagem(quantidade);
      })
      .catch((erroCapturado) => {
        if (!cancelado) {
          setErro(erroCapturado instanceof Error ? erroCapturado.message : "Não foi possível contar os blocos.");
        }
      })
      .finally(() => {
        if (!cancelado) setContando(false);
      });

    return () => {
      cancelado = true;
    };
  }, [aberto, modo, inicio, fim, trackId, sucesso]);

  async function excluir() {
    if (!contagem) return;

    const trilhaEscolhida = trilhas.find((t) => t.id === trackId);
    const mensagemConfirmacao =
      modo === "periodo"
        ? `Excluir ${contagem} ${contagem === 1 ? "bloco" : "blocos"} de estudo entre ${new Date(`${inicio}T00:00:00`).toLocaleDateString("pt-BR")} e ${new Date(`${fim}T00:00:00`).toLocaleDateString("pt-BR")}? Isso não pode ser desfeito.`
        : `Excluir os ${contagem} ${contagem === 1 ? "bloco" : "blocos"} de estudo de "${trilhaEscolhida?.title}"? Isso não pode ser desfeito.`;

    if (!window.confirm(mensagemConfirmacao)) return;

    setExcluindo(true);
    setErro(null);
    try {
      const quantidade =
        modo === "periodo"
          ? await removerEventosPorPeriodoAction({
              inicio: new Date(`${inicio}T00:00:00`).toISOString(),
              fim: new Date(`${fim}T23:59:59`).toISOString(),
            })
          : await removerEventosPorTrilhaAction(trackId);

      setSucesso(`${quantidade} ${quantidade === 1 ? "bloco removido" : "blocos removidos"} do calendário.`);
      onLimpo();
    } catch (erroCapturado) {
      setErro(erroCapturado instanceof Error ? erroCapturado.message : "Não foi possível limpar o cronograma.");
    } finally {
      setExcluindo(false);
    }
  }

  return (
    <Dialog open={aberto} onOpenChange={(valor) => (valor ? setAberto(true) : fechar())}>
      <DialogTrigger asChild>
        <Button variante="secundaria">
          <Eraser className="h-4 w-4" /> Limpar cronograma
        </Button>
      </DialogTrigger>

      <DialogContent
        titulo="Limpar cronograma"
        descricao="Remove blocos de estudo gerados ou criados no Cerne — nunca eventos trazidos da sua agenda do Google."
      >
        {sucesso ? (
          <div className="space-y-4">
            <div className="flex items-start gap-2 rounded-lg border border-border bg-bg-subtle p-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" />
              <p className="text-sm text-fg">{sucesso}</p>
            </div>
            <div className="flex justify-end">
              <Button onClick={fechar}>Fechar</Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex gap-1 rounded-lg border border-border bg-bg-subtle p-1">
              <button
                type="button"
                onClick={() => setModo("periodo")}
                className={
                  "flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors " +
                  (modo === "periodo" ? "bg-surface text-fg shadow-sm" : "text-fg-muted hover:text-fg")
                }
              >
                Por período
              </button>
              <button
                type="button"
                onClick={() => setModo("trilha")}
                disabled={trilhas.length === 0}
                className={
                  "flex-1 rounded-md px-3 py-1.5 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 " +
                  (modo === "trilha" ? "bg-surface text-fg shadow-sm" : "text-fg-muted hover:text-fg")
                }
              >
                Por trilha inteira
              </button>
            </div>

            {modo === "periodo" ? (
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="limpar-inicio">De</Label>
                  <input
                    id="limpar-inicio"
                    type="date"
                    value={inicio}
                    onChange={(event) => setInicio(event.target.value)}
                    className="w-full rounded-lg border border-border-strong bg-surface px-3 py-2 text-sm text-fg outline-none focus:border-primary"
                  />
                </div>
                <div className="space-y-1.5">
                  <Label htmlFor="limpar-fim">Até</Label>
                  <input
                    id="limpar-fim"
                    type="date"
                    value={fim}
                    min={inicio}
                    onChange={(event) => setFim(event.target.value)}
                    className="w-full rounded-lg border border-border-strong bg-surface px-3 py-2 text-sm text-fg outline-none focus:border-primary"
                  />
                </div>
              </div>
            ) : (
              <div className="space-y-1.5">
                <Label htmlFor="limpar-trilha">Trilha</Label>
                <Select value={trackId} onValueChange={setTrackId}>
                  <SelectTrigger id="limpar-trilha">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {trilhas.map((trilha) => (
                      <SelectItem key={trilha.id} value={trilha.id}>
                        {trilha.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <p className="text-xs text-fg-subtle">
                  Remove todos os blocos dessa trilha no calendário, de qualquer data.
                </p>
              </div>
            )}

            <p className="text-sm text-fg-muted">
              {contando
                ? "Contando blocos..."
                : contagem === null
                  ? " "
                  : contagem === 0
                    ? "Nenhum bloco encontrado com esse filtro."
                    : `${contagem} ${contagem === 1 ? "bloco será excluído" : "blocos serão excluídos"}.`}
            </p>

            {erro ? <ErrorText>{erro}</ErrorText> : null}

            <div className="flex justify-end gap-2">
              <Button variante="secundaria" onClick={fechar} disabled={excluindo}>
                Cancelar
              </Button>
              <Button variante="perigo" onClick={excluir} disabled={excluindo || contando || !contagem}>
                {excluindo ? "Excluindo..." : contagem ? `Excluir ${contagem} ${contagem === 1 ? "bloco" : "blocos"}` : "Excluir"}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
