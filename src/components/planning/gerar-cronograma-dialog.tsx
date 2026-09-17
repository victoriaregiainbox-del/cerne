"use client";

import { useState } from "react";
import { CalendarPlus, CheckCircle2, Info } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Dialog, DialogTrigger, DialogContent } from "@/components/ui/dialog";
import { Label, ErrorText } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { SELECT_VAZIO, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { DisponibilidadeEditor, type FaixaEditavel } from "@/components/planning/disponibilidade-editor";
import { atualizarDisponibilidadeAction, gerarCronogramaAction } from "@/lib/planning/actions";

interface Trilha {
  id: string;
  title: string;
}

export function GerarCronogramaDialog({
  trilhas,
  trilhaPreSelecionadaId,
  faixasIniciais,
  horasSemanaisIniciais,
  onGerado,
}: {
  trilhas: Trilha[];
  trilhaPreSelecionadaId?: string;
  faixasIniciais: FaixaEditavel[];
  horasSemanaisIniciais: number | null;
  onGerado: () => void;
}) {
  const [aberto, setAberto] = useState(false);
  const [trackId, setTrackId] = useState(trilhaPreSelecionadaId ?? "");
  const [faixas, setFaixas] = useState<FaixaEditavel[]>(faixasIniciais);
  const [horasSemanais, setHorasSemanais] = useState<number | "">(horasSemanaisIniciais ?? "");
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [resultado, setResultado] = useState<Awaited<ReturnType<typeof gerarCronogramaAction>> | null>(null);

  function reabrirFormulario() {
    setResultado(null);
    setErro(null);
  }

  async function gerar() {
    setErro(null);
    setSalvando(true);
    try {
      await atualizarDisponibilidadeAction({
        horasSemanais: horasSemanais === "" ? null : horasSemanais,
        faixas,
      });
      const resumo = await gerarCronogramaAction({ trackId: trackId || undefined });
      setResultado(resumo);
      onGerado();
    } catch (erroCapturado) {
      setErro(erroCapturado instanceof Error ? erroCapturado.message : "Não foi possível gerar o cronograma.");
    } finally {
      setSalvando(false);
    }
  }

  return (
    <Dialog
      open={aberto}
      onOpenChange={(valor) => {
        setAberto(valor);
        if (!valor) reabrirFormulario();
      }}
    >
      <DialogTrigger asChild>
        <Button>
          <CalendarPlus className="h-4 w-4" /> Gerar cronograma
        </Button>
      </DialogTrigger>
      <DialogContent
        titulo="Gerar cronograma"
        descricao="A partir da sua disponibilidade e do conteúdo pendente, monta os blocos de estudo automaticamente."
      >
        {resultado ? (
          <div className="space-y-4">
            <div className="flex items-start gap-2 rounded-lg border border-border bg-bg-subtle p-3">
              <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-success" />
              <div className="space-y-1 text-sm">
                {resultado.mensagem ? (
                  <p className="text-fg">{resultado.mensagem}</p>
                ) : (
                  <>
                    <p className="text-fg">
                      {resultado.blocosCriados === 0
                        ? "Nenhum bloco novo — o horário disponível já está todo ocupado."
                        : `${resultado.blocosCriados} ${resultado.blocosCriados === 1 ? "bloco criado" : "blocos criados"} no calendário.`}
                    </p>
                    {resultado.dataPrevisaoConclusao ? (
                      <p className="text-fg-muted">
                        Previsão de conclusão:{" "}
                        <strong className="font-medium text-fg">
                          {new Date(resultado.dataPrevisaoConclusao).toLocaleDateString("pt-BR", {
                            day: "2-digit",
                            month: "long",
                            year: "numeric",
                          })}
                        </strong>
                        .
                      </p>
                    ) : null}
                  </>
                )}
              </div>
            </div>

            {resultado.estourouPrazo ? (
              <div className="flex items-start gap-2 rounded-lg border border-border bg-warning-soft-bg p-3">
                <Info className="mt-0.5 h-5 w-5 shrink-0 text-warning" />
                <p className="text-sm text-warning-soft-fg">
                  No ritmo atual, o conteúdo não cabe todo até a data-alvo — a previsão passa dela em{" "}
                  <strong>{resultado.diasExcedentes}</strong> {resultado.diasExcedentes === 1 ? "dia" : "dias"}.
                  Sem problema: o cronograma já foi ajustado com o que coube, e você pode aumentar sua
                  disponibilidade ou revisar o prazo quando quiser.
                </p>
              </div>
            ) : null}

            {resultado.blocosNaoAlocados > 0 && !resultado.estourouPrazo ? (
              <Badge tom="info">
                {resultado.blocosNaoAlocados} {resultado.blocosNaoAlocados === 1 ? "bloco" : "blocos"} ainda sem
                horário — tente ampliar sua disponibilidade.
              </Badge>
            ) : null}

            <div className="flex justify-end gap-2">
              <Button variante="secundaria" onClick={reabrirFormulario}>
                Gerar de novo
              </Button>
              <Button onClick={() => setAberto(false)}>Fechar</Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {trilhas.length > 0 ? (
              <div className="space-y-1.5">
                <Label htmlFor="trilha-cronograma">Trilha</Label>
                <Select
                  value={trackId || SELECT_VAZIO}
                  onValueChange={(valor) => setTrackId(valor === SELECT_VAZIO ? "" : valor)}
                >
                  <SelectTrigger id="trilha-cronograma">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value={SELECT_VAZIO}>Todas as trilhas ativas</SelectItem>
                    {trilhas.map((trilha) => (
                      <SelectItem key={trilha.id} value={trilha.id}>
                        {trilha.title}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            ) : null}

            <DisponibilidadeEditor
              faixas={faixas}
              onChange={setFaixas}
              horasSemanais={horasSemanais}
              onChangeHorasSemanais={setHorasSemanais}
            />

            {erro ? <ErrorText>{erro}</ErrorText> : null}

            <div className="flex justify-end gap-2">
              <Button variante="secundaria" onClick={() => setAberto(false)} disabled={salvando}>
                Cancelar
              </Button>
              <Button onClick={gerar} disabled={salvando || faixas.length === 0}>
                {salvando ? "Gerando..." : "Gerar cronograma"}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
