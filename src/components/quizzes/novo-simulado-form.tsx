"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input, Label, ErrorText, HelperText } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogTrigger, DialogContent } from "@/components/ui/dialog";
import { SELECT_VAZIO, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ROTULO_DIFICULDADE } from "./rotulos";
import { criarSimuladoAction } from "@/lib/quizzes/actions";

const DIFICULDADES = ["INTRODUTORIO", "BASICO", "INTERMEDIARIO", "AVANCADO", "ESPECIALISTA"] as const;

export function NovoSimuladoForm({
  trackId,
  modulos,
}: {
  trackId: string;
  modulos: { id: string; title: string }[];
}) {
  const router = useRouter();
  const [aberto, setAberto] = useState(false);
  const [titulo, setTitulo] = useState("Simulado");
  const [quantidade, setQuantidade] = useState(10);
  const [tempoMinutos, setTempoMinutos] = useState<number | "">("");
  const [moduloIds, setModuloIds] = useState<string[]>([]);
  const [dificuldade, setDificuldade] = useState("");
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  async function criar() {
    setErro(null);
    setSalvando(true);
    try {
      const quiz = await criarSimuladoAction(trackId, {
        titulo: titulo.trim() || "Simulado",
        quantidade,
        tempoMinutos: tempoMinutos === "" ? undefined : tempoMinutos,
        moduloIds: moduloIds.length > 0 ? moduloIds : undefined,
        dificuldade: dificuldade || undefined,
      });
      router.push(`/simulados/${quiz.id}`);
    } catch (erroCapturado) {
      setErro(erroCapturado instanceof Error ? erroCapturado.message : "Não foi possível criar o simulado.");
      setSalvando(false);
    }
  }

  return (
    <Dialog open={aberto} onOpenChange={setAberto}>
      <DialogTrigger asChild>
        <Button>Novo simulado</Button>
      </DialogTrigger>
      <DialogContent titulo="Configurar simulado">
        <div className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="titulo-simulado">Nome</Label>
            <Input id="titulo-simulado" value={titulo} onChange={(event) => setTitulo(event.target.value)} />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="quantidade-simulado">Quantidade de questões</Label>
              <Input
                id="quantidade-simulado"
                type="number"
                min={1}
                max={100}
                value={quantidade}
                onChange={(event) => setQuantidade(Number(event.target.value))}
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="tempo-simulado">Tempo (min, opcional)</Label>
              <Input
                id="tempo-simulado"
                type="number"
                min={1}
                value={tempoMinutos}
                onChange={(event) => setTempoMinutos(event.target.value ? Number(event.target.value) : "")}
                placeholder="Sem limite"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="dificuldade-simulado">Dificuldade (opcional)</Label>
            <Select
              value={dificuldade || SELECT_VAZIO}
              onValueChange={(valor) => setDificuldade(valor === SELECT_VAZIO ? "" : valor)}
            >
              <SelectTrigger id="dificuldade-simulado">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={SELECT_VAZIO}>Todas as dificuldades</SelectItem>
                {DIFICULDADES.map((d) => (
                  <SelectItem key={d} value={d}>
                    {ROTULO_DIFICULDADE[d]}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {modulos.length > 0 ? (
            <div className="space-y-1.5">
              <Label>Módulos (nenhum marcado = trilha inteira)</Label>
              <div className="max-h-40 space-y-1.5 overflow-y-auto">
                {modulos.map((modulo) => (
                  <Checkbox
                    key={modulo.id}
                    id={`modulo-${modulo.id}`}
                    label={modulo.title}
                    checked={moduloIds.includes(modulo.id)}
                    onCheckedChange={(marcado) =>
                      setModuloIds((atual) =>
                        marcado ? [...atual, modulo.id] : atual.filter((id) => id !== modulo.id)
                      )
                    }
                  />
                ))}
              </div>
            </div>
          ) : null}

          <HelperText>O simulado só usa questões que já existem no banco de questões da trilha.</HelperText>

          {erro ? <ErrorText>{erro}</ErrorText> : null}

          <div className="flex justify-end gap-2">
            <Button variante="secundaria" onClick={() => setAberto(false)} disabled={salvando}>
              Cancelar
            </Button>
            <Button onClick={criar} disabled={salvando}>
              {salvando ? "Criando..." : "Começar simulado"}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
