"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { CheckCircle2, Loader2, XCircle } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button, buttonClasses } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ErrorText, Label } from "@/components/ui/input";
import { SELECT_VAZIO, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/components/ui/toast";
import { corrigirProvaAction } from "@/lib/quizzes/actions";
import { AreaResposta } from "./area-resposta";
import { descreverRespostaCorreta } from "./descrever-resposta";
import { ROTULO_TIPO_QUESTAO, ROTULO_DIFICULDADE, TOM_DIFICULDADE } from "./rotulos";

// Só enunciado e alternativas — o gabarito e a explicação NÃO vêm junto: eles
// chegam do servidor depois que a prova é enviada (ver corrigirProvaAction).
export interface QuestaoDaProva {
  id: string;
  tipo: string;
  enunciado: string;
  opcoes: unknown;
  dificuldade: string;
  modulo: { id: string; title: string } | null;
}

interface ResultadoDaQuestao {
  acertou: boolean;
  respostaCorreta: unknown;
  explicacao: string | null;
}

interface ResumoDaProva {
  acertos: number;
  total: number;
  scorePercent: number;
}

const SEM_MODULO = "__sem_modulo__";

function estaRespondida(valor: unknown): boolean {
  if (valor === null || valor === undefined) return false;
  if (typeof valor === "string") return valor.trim().length > 0;
  if (typeof valor === "object") return Object.values(valor as Record<string, unknown>).some(Boolean);
  return true;
}

export function ProvaQuestoes({ trackId, questoes }: { trackId: string; questoes: QuestaoDaProva[] }) {
  const { notificarConquistas } = useToast();
  const [respostas, setRespostas] = useState<Record<string, unknown>>({});
  const [resultados, setResultados] = useState<Record<string, ResultadoDaQuestao> | null>(null);
  const [resumo, setResumo] = useState<ResumoDaProva | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [filtroModulo, setFiltroModulo] = useState(SELECT_VAZIO);

  const modulos = useMemo(() => {
    const mapa = new Map<string, string>();
    for (const questao of questoes) {
      mapa.set(questao.modulo?.id ?? SEM_MODULO, questao.modulo?.title ?? "Sem módulo");
    }
    return Array.from(mapa, ([id, titulo]) => ({ id, titulo }));
  }, [questoes]);

  const visiveis = useMemo(
    () =>
      filtroModulo === SELECT_VAZIO
        ? questoes
        : questoes.filter((questao) => (questao.modulo?.id ?? SEM_MODULO) === filtroModulo),
    [questoes, filtroModulo]
  );

  const corrigida = resultados !== null;
  const respondidas = visiveis.filter((questao) => estaRespondida(respostas[questao.id])).length;
  const semResposta = visiveis.length - respondidas;

  async function enviar() {
    setEnviando(true);
    setErro(null);
    const resultado = await corrigirProvaAction(trackId, {
      questionIds: visiveis.map((questao) => questao.id),
      respostas: Object.fromEntries(visiveis.map((questao) => [questao.id, respostas[questao.id] ?? null])),
    });
    setEnviando(false);

    if (!resultado.ok) {
      setErro(resultado.erro);
      return;
    }

    setResultados(Object.fromEntries(resultado.resultados.map((item) => [item.id, item])));
    setResumo({ acertos: resultado.acertos, total: resultado.total, scorePercent: resultado.scorePercent });
    notificarConquistas(resultado.conquistasDesbloqueadas);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function refazer() {
    setRespostas({});
    setResultados(null);
    setResumo(null);
    setErro(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  return (
    <div className="space-y-5">
      {resumo ? (
        <Card className="space-y-3 text-center" role="status">
          <p className="text-sm text-fg-muted">Resultado da prova</p>
          <p className="text-4xl font-semibold text-fg">{Math.round(resumo.scorePercent)}%</p>
          <p className="text-sm text-fg-muted">
            Você acertou {resumo.acertos} de {resumo.total} {resumo.total === 1 ? "questão" : "questões"}.
            {resumo.acertos < resumo.total ? " Veja abaixo o que errou e a explicação de cada uma." : " Perfeito!"}
          </p>
          <div className="flex flex-wrap items-center justify-center gap-2">
            <Button onClick={refazer}>Refazer a prova</Button>
            <Link href={`/trilhas/${trackId}/simulados`} className={buttonClasses("secundaria", "md")}>
              Ver nos simulados
            </Link>
          </div>
        </Card>
      ) : (
        <p className="text-sm text-fg-muted">
          Responda as questões abaixo e envie no final. O gabarito só aparece depois do envio.
        </p>
      )}

      {modulos.length > 1 && !corrigida ? (
        <div className="max-w-xs space-y-1.5">
          <Label htmlFor="filtro-modulo-prova">Módulo</Label>
          <Select value={filtroModulo} onValueChange={setFiltroModulo}>
            <SelectTrigger id="filtro-modulo-prova">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value={SELECT_VAZIO}>Todos os módulos</SelectItem>
              {modulos.map((modulo) => (
                <SelectItem key={modulo.id} value={modulo.id}>
                  {modulo.titulo}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      ) : null}

      <ol className="space-y-4">
        {visiveis.map((questao, indice) => {
          const resultado = resultados?.[questao.id];
          return (
            <li key={questao.id}>
              <Card className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 space-y-2">
                    <p className="text-xs font-medium text-fg-subtle">Questão {indice + 1}</p>
                    <p className="whitespace-pre-line break-words text-fg">{questao.enunciado}</p>
                  </div>
                  {resultado ? (
                    resultado.acertou ? (
                      <CheckCircle2 className="h-6 w-6 shrink-0 text-success" aria-label="Acertou" />
                    ) : (
                      <XCircle className="h-6 w-6 shrink-0 text-danger" aria-label="Errou" />
                    )
                  ) : null}
                </div>

                <AreaResposta
                  questao={questao}
                  resposta={respostas[questao.id]}
                  onMudar={(valor) => setRespostas((atual) => ({ ...atual, [questao.id]: valor }))}
                  desabilitado={enviando || corrigida}
                  resultado={resultado ? { acertou: resultado.acertou, correta: resultado.respostaCorreta } : undefined}
                />

                {resultado && !resultado.acertou ? (
                  <div className="space-y-2 rounded-lg bg-danger-soft-bg px-3 py-3 text-sm text-danger-soft-fg">
                    <p className="font-medium">Errou</p>
                    {estaRespondida(respostas[questao.id]) ? null : <p>Você não respondeu esta questão.</p>}
                    <p>
                      <span className="font-medium">Resposta correta: </span>
                      {descreverRespostaCorreta(questao.tipo, questao.opcoes, resultado.respostaCorreta)}
                    </p>
                    {resultado.explicacao ? <p>{resultado.explicacao}</p> : null}
                  </div>
                ) : null}
                {resultado?.acertou ? <p className="text-sm font-medium text-success">Acertou!</p> : null}

                <div className="flex flex-wrap items-center gap-1.5">
                  <Badge tom="neutro">{ROTULO_TIPO_QUESTAO[questao.tipo] ?? questao.tipo}</Badge>
                  <Badge tom={TOM_DIFICULDADE[questao.dificuldade] ?? "neutro"}>
                    {ROTULO_DIFICULDADE[questao.dificuldade] ?? questao.dificuldade}
                  </Badge>
                  {questao.modulo ? <Badge tom="info">{questao.modulo.title}</Badge> : null}
                </div>
              </Card>
            </li>
          );
        })}
      </ol>

      {!corrigida ? (
        <div className="space-y-3 rounded-xl border border-border bg-surface p-4">
          <p className="text-sm text-fg-muted">
            {respondidas} de {visiveis.length} respondidas.
            {semResposta > 0 ? " As que ficarem em branco contam como erradas." : ""}
          </p>
          {erro ? <ErrorText>{erro}</ErrorText> : null}
          <Button onClick={enviar} disabled={enviando || visiveis.length === 0}>
            {enviando ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
            {enviando ? "Corrigindo..." : "Enviar respostas"}
          </Button>
        </div>
      ) : (
        <div className="flex justify-center">
          <Button onClick={refazer} variante="secundaria">
            Refazer a prova
          </Button>
        </div>
      )}
    </div>
  );
}
