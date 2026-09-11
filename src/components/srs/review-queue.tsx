"use client";

import { useState } from "react";
import { CheckCircle2 } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { EmptyState } from "@/components/ui/empty-state";
import { useToast } from "@/components/ui/toast";
import { FlashcardFace } from "@/components/flashcards/flashcard-face";
import { corDaTrilha } from "@/components/tracks/track-badge-color";
import { preverProximasDatas, type NotaRevisao } from "@/lib/srs/fsrs";
import { revisarCartaoAction } from "@/lib/srs/actions";
import type { listarFilaDeRevisao } from "@/lib/srs/service";

type ItemFila = Awaited<ReturnType<typeof listarFilaDeRevisao>>[number];

const BOTOES: { nota: NotaRevisao; rotulo: string; variante: "secundaria" | "perigo" | "primaria" }[] = [
  { nota: "novamente", rotulo: "Novamente", variante: "perigo" },
  { nota: "dificil", rotulo: "Difícil", variante: "secundaria" },
  { nota: "bom", rotulo: "Bom", variante: "primaria" },
  { nota: "facil", rotulo: "Fácil", variante: "secundaria" },
];

function formatarIntervalo(data: Date, agora: Date): string {
  const minutos = Math.round((data.getTime() - agora.getTime()) / 60000);
  if (minutos < 60) return `${Math.max(1, minutos)} min`;
  const horas = Math.round(minutos / 60);
  if (horas < 24) return `${horas} h`;
  const dias = Math.round(horas / 24);
  if (dias < 30) return `${dias} d`;
  const meses = Math.round(dias / 30);
  return `${meses} m`;
}

export function ReviewQueue({ filaInicial }: { filaInicial: ItemFila[] }) {
  // A fila vira estado local logo na primeira renderização e nunca mais
  // escuta o prop de novo: cada "revisarCartaoAction" chama
  // revalidatePath("/revisao"), o que refaz a busca no servidor e troca
  // esse prop por uma lista mais curta — se continuássemos lendo
  // filaInicial[indice] a cada render, o índice local ficaria fora de
  // sincronia com a lista nova e a fila pareceria "acabar" cedo demais.
  const [fila, setFila] = useState(filaInicial);
  const [revelado, setRevelado] = useState(false);
  const [enviando, setEnviando] = useState(false);
  const [totalInicial] = useState(filaInicial.length);
  const { notificarConquistas } = useToast();

  const item = fila[0];

  if (!item) {
    return (
      <EmptyState
        icone={<CheckCircle2 />}
        titulo="Tudo revisado por aqui"
        descricao="Volte mais tarde para a próxima leva de revisões."
      />
    );
  }

  const agora = new Date();
  const preview = preverProximasDatas(
    {
      due: item.due,
      stability: item.stability,
      difficulty: item.difficulty,
      scheduledDays: item.scheduledDays,
      learningSteps: item.learningSteps,
      reps: item.reps,
      lapses: item.lapses,
      state: item.state,
      lastReviewAt: item.lastReviewAt,
    },
    agora
  );

  async function avaliar(nota: NotaRevisao) {
    setEnviando(true);
    try {
      const resultado = await revisarCartaoAction(item.id, nota);
      notificarConquistas(resultado.conquistasDesbloqueadas);
      setFila((atual) => atual.slice(1));
      setRevelado(false);
    } finally {
      setEnviando(false);
    }
  }

  const trilha = item.topic?.module.axis.track ?? item.flashcard?.deck.track;
  const cor = trilha ? corDaTrilha(trilha.color) : null;

  return (
    <Card className="space-y-5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 text-xs text-fg-subtle">
          {cor ? <span className={`h-2.5 w-2.5 rounded-full ${cor.bg}`} /> : null}
          {trilha?.title}
        </div>
        <Badge tom="neutro">
          {totalInicial - fila.length + 1} de {totalInicial}
        </Badge>
      </div>

      {item.topic ? (
        <div className="space-y-3">
          <p className="text-xs font-medium uppercase tracking-wide text-fg-subtle">Tópico</p>
          <p className="text-lg font-medium text-fg">{item.topic.title}</p>
          {revelado && item.topic.description ? (
            <p className="text-sm text-fg-muted">{item.topic.description}</p>
          ) : null}
        </div>
      ) : item.flashcard ? (
        <div className="space-y-3">
          <p className="text-xs font-medium uppercase tracking-wide text-fg-subtle">Flashcard</p>
          <FlashcardFace
            tipo={item.flashcard.type}
            frente={item.flashcard.front}
            verso={item.flashcard.back}
            linguagemCodigo={item.flashcard.codeLanguage}
            urlImagem={item.flashcard.imageUrl}
            ladoMostrado={revelado ? "verso" : "frente"}
          />
        </div>
      ) : null}

      {!revelado ? (
        <Button onClick={() => setRevelado(true)} className="w-full">
          Mostrar resposta
        </Button>
      ) : (
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          {BOTOES.map((botao) => (
            <Button
              key={botao.nota}
              variante={botao.variante}
              disabled={enviando}
              onClick={() => avaliar(botao.nota)}
              className="flex-col gap-0.5 py-2.5"
            >
              <span>{botao.rotulo}</span>
              <span className="text-xs font-normal opacity-80">{formatarIntervalo(preview[botao.nota], agora)}</span>
            </Button>
          ))}
        </div>
      )}
    </Card>
  );
}
