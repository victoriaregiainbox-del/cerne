"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Clock, CheckCircle2, XCircle } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/components/ui/toast";
import { SELECT_VAZIO, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { registrarRespostaAction, finalizarSimuladoAction } from "@/lib/quizzes/actions";
import { ROTULO_TIPO_QUESTAO, type OpcaoQuestao, type OpcoesAssociacao } from "./rotulos";

interface Questao {
  id: string;
  ordem: number;
  tipo: string;
  enunciado: string;
  opcoes: unknown;
  dificuldade: string;
  modulo: { id: string; title: string } | null;
  respostaCorreta: unknown;
  explicacao: string | null;
  respostaSelecionada: unknown;
  acertou: boolean | null;
}

interface Simulado {
  id: string;
  titulo: string;
  config: { tempoMinutos: number | null };
  startedAt: Date | null;
  finalizado: boolean;
  scorePercent: number | null;
  trilha: { id: string; title: string };
  questoes: Questao[];
}

interface DesempenhoModulo {
  moduloId: string | null;
  moduloTitulo: string;
  total: number;
  acertos: number;
  taxaAcerto: number;
}

function AreaResposta({
  questao,
  resposta,
  onMudar,
  desabilitado,
}: {
  questao: Questao;
  resposta: unknown;
  onMudar: (valor: unknown) => void;
  desabilitado: boolean;
}) {
  if (questao.tipo === "MULTIPLA_ESCOLHA") {
    const opcoes = (questao.opcoes as OpcaoQuestao[]) ?? [];
    return (
      <div className="space-y-2">
        {opcoes.map((opcao) => (
          <label
            key={opcao.id}
            className="flex items-center gap-2.5 rounded-lg border border-border-strong px-3 py-2 text-sm text-fg has-[:checked]:border-primary has-[:checked]:bg-primary-soft-bg"
          >
            <input
              type="radio"
              name={`questao-${questao.id}`}
              checked={resposta === opcao.id}
              onChange={() => onMudar(opcao.id)}
              disabled={desabilitado}
            />
            {opcao.texto}
          </label>
        ))}
      </div>
    );
  }

  if (questao.tipo === "VERDADEIRO_FALSO") {
    return (
      <div className="flex gap-3">
        {[
          { valor: true, rotulo: "Verdadeiro" },
          { valor: false, rotulo: "Falso" },
        ].map((opcao) => (
          <label
            key={String(opcao.valor)}
            className="flex flex-1 items-center justify-center gap-2 rounded-lg border border-border-strong px-3 py-2 text-sm text-fg has-[:checked]:border-primary has-[:checked]:bg-primary-soft-bg"
          >
            <input
              type="radio"
              name={`questao-${questao.id}`}
              checked={resposta === opcao.valor}
              onChange={() => onMudar(opcao.valor)}
              disabled={desabilitado}
            />
            {opcao.rotulo}
          </label>
        ))}
      </div>
    );
  }

  if (questao.tipo === "RESPOSTA_CURTA") {
    return (
      <input
        type="text"
        value={typeof resposta === "string" ? resposta : ""}
        onChange={(event) => onMudar(event.target.value)}
        disabled={desabilitado}
        className="w-full rounded-lg border border-border-strong bg-surface px-3 py-2 text-sm text-fg outline-none focus:border-primary"
      />
    );
  }

  if (questao.tipo === "ASSOCIACAO") {
    const opcoes = (questao.opcoes as OpcoesAssociacao) ?? { esquerda: [], direita: [] };
    const pares = (resposta as Record<string, string>) ?? {};

    return (
      <div className="space-y-2">
        {opcoes.esquerda.map((item) => (
          <div key={item.id} className="flex items-center gap-2 text-sm">
            <span className="w-1/2 text-fg">{item.texto}</span>
            <Select
              value={pares[item.id] || SELECT_VAZIO}
              onValueChange={(valor) => onMudar({ ...pares, [item.id]: valor === SELECT_VAZIO ? "" : valor })}
              disabled={desabilitado}
            >
              <SelectTrigger className="w-1/2">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={SELECT_VAZIO}>Combina com...</SelectItem>
                {opcoes.direita.map((direita) => (
                  <SelectItem key={direita.id} value={direita.id}>
                    {direita.texto}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ))}
      </div>
    );
  }

  return null;
}

function formatarCronometro(segundos: number) {
  const minutos = Math.floor(segundos / 60);
  const resto = segundos % 60;
  return `${String(minutos).padStart(2, "0")}:${String(resto).padStart(2, "0")}`;
}

export function QuizRunner({
  simulado,
  desempenhoPorModulo,
}: {
  simulado: Simulado;
  desempenhoPorModulo: DesempenhoModulo[];
}) {
  const router = useRouter();
  const { notificarConquistas } = useToast();
  const [indice, setIndice] = useState(0);
  const [respostas, setRespostas] = useState<Record<string, unknown>>(() =>
    Object.fromEntries(simulado.questoes.map((q) => [q.id, q.respostaSelecionada]))
  );
  const [finalizando, setFinalizando] = useState(false);

  const prazoFinal = useMemo(() => {
    if (!simulado.config.tempoMinutos || !simulado.startedAt) return null;
    return new Date(simulado.startedAt).getTime() + simulado.config.tempoMinutos * 60000;
  }, [simulado.config.tempoMinutos, simulado.startedAt]);

  const [segundosRestantes, setSegundosRestantes] = useState<number | null>(() =>
    prazoFinal ? Math.max(0, Math.round((prazoFinal - Date.now()) / 1000)) : null
  );

  useEffect(() => {
    if (!prazoFinal || simulado.finalizado) return;
    const intervalo = setInterval(() => {
      setSegundosRestantes(Math.max(0, Math.round((prazoFinal - Date.now()) / 1000)));
    }, 1000);
    return () => clearInterval(intervalo);
  }, [prazoFinal, simulado.finalizado]);

  useEffect(() => {
    if (segundosRestantes === 0 && !simulado.finalizado && !finalizando) {
      finalizar();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [segundosRestantes]);

  async function responder(questionId: string, valor: unknown) {
    setRespostas((atual) => ({ ...atual, [questionId]: valor }));
    await registrarRespostaAction(simulado.id, { questionId, resposta: valor });
  }

  async function finalizar() {
    setFinalizando(true);
    const resultado = await finalizarSimuladoAction(simulado.id);
    notificarConquistas(resultado.conquistasDesbloqueadas);
    router.refresh();
  }

  if (simulado.finalizado) {
    return (
      <div className="space-y-6">
        <Card className="space-y-2 text-center">
          <p className="text-sm text-fg-muted">Resultado final</p>
          <p className="text-4xl font-semibold text-fg">{simulado.scorePercent}%</p>
          <p className="text-sm text-fg-muted">
            {simulado.questoes.filter((q) => q.acertou).length} de {simulado.questoes.length} questões
            certas
          </p>
        </Card>

        {desempenhoPorModulo.length > 1 ? (
          <Card className="space-y-3">
            <p className="text-sm font-medium text-fg">Taxa de acerto por módulo</p>
            {desempenhoPorModulo.map((modulo) => (
              <div key={modulo.moduloId ?? "sem-modulo"} className="space-y-1">
                <div className="flex items-center justify-between text-xs text-fg-muted">
                  <span>{modulo.moduloTitulo}</span>
                  <span>{modulo.taxaAcerto}%</span>
                </div>
                <Progress valor={modulo.taxaAcerto} rotulo={`Acerto em ${modulo.moduloTitulo}`} />
              </div>
            ))}
            {desempenhoPorModulo[0] ? (
              <p className="text-xs text-fg-subtle">
                Ponto mais fraco: {desempenhoPorModulo[0].moduloTitulo} ({desempenhoPorModulo[0].taxaAcerto}%
                de acerto).
              </p>
            ) : null}
          </Card>
        ) : null}

        <div className="space-y-3">
          <p className="text-sm font-medium text-fg">Gabarito comentado</p>
          {simulado.questoes.map((questao) => (
            <Card key={questao.id} className="space-y-2">
              <div className="flex items-start justify-between gap-2">
                <p className="text-sm text-fg">{questao.enunciado}</p>
                {questao.acertou ? (
                  <CheckCircle2 className="h-5 w-5 shrink-0 text-success" />
                ) : (
                  <XCircle className="h-5 w-5 shrink-0 text-danger" />
                )}
              </div>
              <Badge tom="neutro">{ROTULO_TIPO_QUESTAO[questao.tipo] ?? questao.tipo}</Badge>
              {questao.explicacao ? <p className="text-sm text-fg-muted">{questao.explicacao}</p> : null}
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const questaoAtual = simulado.questoes[indice];

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <Badge tom="neutro">
          Questão {indice + 1} de {simulado.questoes.length}
        </Badge>
        {segundosRestantes !== null ? (
          <span className="flex items-center gap-1.5 text-sm font-medium text-fg-muted">
            <Clock className="h-4 w-4" /> {formatarCronometro(segundosRestantes)}
          </span>
        ) : null}
      </div>

      <Card className="space-y-4">
        <p className="text-fg">{questaoAtual.enunciado}</p>
        <AreaResposta
          questao={questaoAtual}
          resposta={respostas[questaoAtual.id]}
          onMudar={(valor) => responder(questaoAtual.id, valor)}
          desabilitado={finalizando}
        />
      </Card>

      <div className="flex items-center justify-between">
        <Button
          variante="secundaria"
          disabled={indice === 0}
          onClick={() => setIndice((i) => Math.max(0, i - 1))}
        >
          Anterior
        </Button>

        {indice < simulado.questoes.length - 1 ? (
          <Button onClick={() => setIndice((i) => i + 1)}>Próxima</Button>
        ) : (
          <Button onClick={finalizar} disabled={finalizando}>
            {finalizando ? "Corrigindo..." : "Finalizar simulado"}
          </Button>
        )}
      </div>
    </div>
  );
}
