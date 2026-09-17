"use client";

import { useEffect, useState } from "react";
import { Play, Pause, Square } from "lucide-react";

import { Dialog, DialogContent } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Label, Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/toast";
import { registrarSessaoAction } from "@/lib/tracks/actions";

type Fase = "foco" | "pausa-curta" | "pausa-longa";
type TipoAtividade = "PRATICA" | "QUESTAO" | "PROJETO" | "LEITURA" | "FLASHCARD";

const ATIVIDADES: { valor: TipoAtividade; rotulo: string }[] = [
  { valor: "PRATICA", rotulo: "Prática" },
  { valor: "QUESTAO", rotulo: "Questões" },
  { valor: "PROJETO", rotulo: "Projeto" },
  { valor: "LEITURA", rotulo: "Leitura" },
  { valor: "FLASHCARD", rotulo: "Flashcards" },
];

const ROTULO_FASE: Record<Fase, string> = {
  foco: "Foco",
  "pausa-curta": "Pausa curta",
  "pausa-longa": "Pausa longa",
};

function formatarTempo(segundosTotais: number) {
  const minutos = Math.floor(segundosTotais / 60);
  const segundos = segundosTotais % 60;
  return `${String(minutos).padStart(2, "0")}:${String(segundos).padStart(2, "0")}`;
}

const CICLOS_ATE_PAUSA_LONGA = 4;

export function StudyTimerDialog({
  trackId,
  topicId,
  titulo,
  onFechar,
  onRegistrada,
}: {
  trackId: string;
  topicId?: string;
  titulo: string;
  onFechar: () => void;
  onRegistrada: () => void;
}) {
  const [modo, setModo] = useState<"pomodoro" | "livre">("pomodoro");
  const [focoMin, setFocoMin] = useState(25);
  const [pausaCurtaMin, setPausaCurtaMin] = useState(5);
  const [pausaLongaMin, setPausaLongaMin] = useState(15);

  const [rodando, setRodando] = useState(false);
  const [fase, setFase] = useState<Fase>("foco");
  const [cicloAtual, setCicloAtual] = useState(1);
  const [segundosRestantesPomodoro, setSegundosRestantesPomodoro] = useState(focoMin * 60);
  const [segundosLivre, setSegundosLivre] = useState(0);
  const [segundosEstudados, setSegundosEstudados] = useState(0);

  const [horarioInicio, setHorarioInicio] = useState<Date | null>(null);
  const [encerrando, setEncerrando] = useState(false);
  const [tipoAtividade, setTipoAtividade] = useState<TipoAtividade>("PRATICA");
  const [foco, setFoco] = useState(3);
  const [nota, setNota] = useState("");
  const [salvando, setSalvando] = useState(false);
  const { notificarConquistas } = useToast();

  useEffect(() => {
    if (!rodando) return;

    const intervalo = setInterval(() => {
      if (modo === "livre") {
        setSegundosLivre((atual) => atual + 1);
        setSegundosEstudados((atual) => atual + 1);
        return;
      }

      setSegundosRestantesPomodoro((atual) => {
        if (atual > 1) {
          if (fase === "foco") setSegundosEstudados((estudados) => estudados + 1);
          return atual - 1;
        }

        // Fase terminou: avança para a próxima.
        if (fase === "foco") {
          const proximaEhLonga = cicloAtual % CICLOS_ATE_PAUSA_LONGA === 0;
          setFase(proximaEhLonga ? "pausa-longa" : "pausa-curta");
          return (proximaEhLonga ? pausaLongaMin : pausaCurtaMin) * 60;
        }

        if (fase === "pausa-curta") {
          setCicloAtual((c) => c + 1);
          setFase("foco");
          return focoMin * 60;
        }

        setCicloAtual(1);
        setFase("foco");
        return focoMin * 60;
      });
    }, 1000);

    return () => clearInterval(intervalo);
  }, [rodando, modo, fase, cicloAtual, focoMin, pausaCurtaMin, pausaLongaMin]);

  function iniciar() {
    if (!horarioInicio) setHorarioInicio(new Date());
    setRodando(true);
  }

  function pausar() {
    setRodando(false);
  }

  function reiniciarConfiguracaoPomodoro(novoFocoMin: number) {
    setFocoMin(novoFocoMin);
    if (!rodando && fase === "foco") setSegundosRestantesPomodoro(novoFocoMin * 60);
  }

  async function finalizarSessao() {
    setSalvando(true);
    try {
      const resultado = await registrarSessaoAction({
        trackId,
        topicId,
        activityType: tipoAtividade,
        startedAt: (horarioInicio ?? new Date()).toISOString(),
        endedAt: new Date().toISOString(),
        focusRating: foco,
        note: nota.trim() || undefined,
        pomodoroConfig:
          modo === "pomodoro"
            ? {
                focusMin: focoMin,
                shortBreakMin: pausaCurtaMin,
                longBreakMin: pausaLongaMin,
                ciclosAteDescansoLongo: CICLOS_ATE_PAUSA_LONGA,
              }
            : undefined,
      });
      notificarConquistas(resultado.conquistasDesbloqueadas);
      onRegistrada();
      onFechar();
    } finally {
      setSalvando(false);
    }
  }

  const jaEstudouAlgo = segundosEstudados > 0;

  return (
    <Dialog open onOpenChange={(aberto) => !aberto && onFechar()}>
      <DialogContent titulo={`Sessão de estudo — ${titulo}`}>
        {!encerrando ? (
          <div className="space-y-5">
            <Tabs value={modo} onValueChange={(v) => setModo(v as "pomodoro" | "livre")}>
              <TabsList>
                <TabsTrigger value="pomodoro" disabled={rodando}>
                  Pomodoro
                </TabsTrigger>
                <TabsTrigger value="livre" disabled={rodando}>
                  Cronômetro livre
                </TabsTrigger>
              </TabsList>

              <TabsContent value="pomodoro" className="pt-4">
                {!rodando && !horarioInicio ? (
                  <div className="mb-4 grid grid-cols-3 gap-3">
                    <div className="space-y-1">
                      <Label htmlFor="foco-min">Foco (min)</Label>
                      <Input
                        id="foco-min"
                        type="number"
                        min={5}
                        max={120}
                        value={focoMin}
                        onChange={(event) => reiniciarConfiguracaoPomodoro(Number(event.target.value))}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="pausa-curta">Pausa curta</Label>
                      <Input
                        id="pausa-curta"
                        type="number"
                        min={1}
                        max={30}
                        value={pausaCurtaMin}
                        onChange={(event) => setPausaCurtaMin(Number(event.target.value))}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label htmlFor="pausa-longa">Pausa longa</Label>
                      <Input
                        id="pausa-longa"
                        type="number"
                        min={5}
                        max={60}
                        value={pausaLongaMin}
                        onChange={(event) => setPausaLongaMin(Number(event.target.value))}
                      />
                    </div>
                  </div>
                ) : null}

                <div className="text-center">
                  <p className="text-sm font-medium text-fg-muted">
                    {ROTULO_FASE[fase]} · ciclo {cicloAtual}
                  </p>
                  <p className="font-mono text-5xl font-semibold text-fg">
                    {formatarTempo(segundosRestantesPomodoro)}
                  </p>
                </div>
              </TabsContent>

              <TabsContent value="livre" className="pt-4">
                <div className="text-center">
                  <p className="text-sm font-medium text-fg-muted">Cronômetro livre</p>
                  <p className="font-mono text-5xl font-semibold text-fg">{formatarTempo(segundosLivre)}</p>
                </div>
              </TabsContent>
            </Tabs>

            <div className="flex justify-center gap-3">
              {!rodando ? (
                <Button onClick={iniciar}>
                  <Play className="h-4 w-4" /> {horarioInicio ? "Continuar" : "Iniciar"}
                </Button>
              ) : (
                <Button variante="secundaria" onClick={pausar}>
                  <Pause className="h-4 w-4" /> Pausar
                </Button>
              )}
              <Button
                variante="perigo"
                disabled={!jaEstudouAlgo}
                onClick={() => {
                  setRodando(false);
                  setEncerrando(true);
                }}
              >
                <Square className="h-4 w-4" /> Encerrar sessão
              </Button>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <p className="text-sm text-fg-muted">
              Você estudou por {formatarTempo(segundosEstudados)}. Registra alguns detalhes
              rápidos antes de salvar:
            </p>

            <div className="space-y-1.5">
              <Label htmlFor="tipo-atividade">Tipo de atividade</Label>
              <Select value={tipoAtividade} onValueChange={(valor) => setTipoAtividade(valor as TipoAtividade)}>
                <SelectTrigger id="tipo-atividade">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {ATIVIDADES.map((atividade) => (
                    <SelectItem key={atividade.valor} value={atividade.valor}>
                      {atividade.rotulo}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="foco-nota">Nível de foco (1 a 5)</Label>
              <input
                id="foco-nota"
                type="range"
                min={1}
                max={5}
                value={foco}
                onChange={(event) => setFoco(Number(event.target.value))}
                className="w-full accent-current text-primary"
              />
              <p className="text-center text-sm text-fg-muted">{foco}/5</p>
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="nota-sessao">O que você fez? (opcional)</Label>
              <textarea
                id="nota-sessao"
                value={nota}
                onChange={(event) => setNota(event.target.value)}
                rows={2}
                className="w-full rounded-lg border border-border-strong bg-surface px-3 py-2 text-sm text-fg outline-none focus:border-primary"
              />
            </div>

            <div className="flex justify-end gap-2">
              <Button variante="secundaria" onClick={() => setEncerrando(false)} disabled={salvando}>
                Voltar
              </Button>
              <Button onClick={finalizarSessao} disabled={salvando}>
                {salvando ? "Salvando..." : "Salvar sessão"}
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
