"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Sparkles, X, Loader2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input, Label, ErrorText, HelperText } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  gerarCurriculoAction,
  adotarCurriculoAction,
  criarTrilhaVaziaAction,
} from "@/lib/tracks/actions";
import type { CurriculoBlueprint } from "@/lib/curriculum/schema";
import type { CurriculoResolvido } from "@/lib/curriculum/resolve";

type Etapa = "pergunta" | "carregando" | "resultado" | "salvando" | "erro";

function contarTopicos(blueprint: CurriculoBlueprint, indiceEixo: number): number {
  return blueprint.eixos[indiceEixo].modulos.reduce((total, modulo) => total + modulo.topicos.length, 0);
}

export function NovaTrilhaFlow() {
  const router = useRouter();

  const [etapa, setEtapa] = useState<Etapa>("pergunta");
  const [assunto, setAssunto] = useState("");
  const [erro, setErro] = useState<string | null>(null);

  const [resultado, setResultado] = useState<CurriculoResolvido | null>(null);
  const [blueprint, setBlueprint] = useState<CurriculoBlueprint | null>(null);
  const [eixosIncluidos, setEixosIncluidos] = useState<boolean[]>([]);
  const [modoEdicao, setModoEdicao] = useState(false);

  async function handleGerar() {
    if (assunto.trim().length < 2) return;

    setEtapa("carregando");
    setErro(null);

    try {
      const gerado = await gerarCurriculoAction(assunto);
      setResultado(gerado);
      setBlueprint(structuredClone(gerado.blueprint));
      setEixosIncluidos(gerado.blueprint.eixos.map(() => true));
      setEtapa("resultado");
    } catch (erroCapturado) {
      setErro(
        erroCapturado instanceof Error
          ? erroCapturado.message
          : "Não foi possível gerar a estrutura de estudo."
      );
      setEtapa("erro");
    }
  }

  async function handleAdotar() {
    if (!blueprint || !resultado) return;

    const indices = eixosIncluidos.flatMap((incluido, indice) => (incluido ? [indice] : []));
    if (indices.length === 0) {
      setErro("Marque pelo menos um eixo para adotar.");
      return;
    }

    setEtapa("salvando");
    setErro(null);

    try {
      const trilha = await adotarCurriculoAction({
        blueprint,
        origin: resultado.origem === "CURADA" ? "CURADA" : "GERADA_IA",
        curriculumTemplateId: undefined,
        indicesEixosSelecionados: indices,
      });
      router.push(`/trilhas/${trilha.id}`);
    } catch (erroCapturado) {
      setErro(erroCapturado instanceof Error ? erroCapturado.message : "Não foi possível salvar a trilha.");
      setEtapa("resultado");
    }
  }

  async function handleComecarDoZero() {
    setEtapa("salvando");
    setErro(null);

    try {
      const trilha = await criarTrilhaVaziaAction({
        titulo: assunto.trim() || "Nova trilha",
      });
      router.push(`/trilhas/${trilha.id}`);
    } catch (erroCapturado) {
      setErro(erroCapturado instanceof Error ? erroCapturado.message : "Não foi possível criar a trilha.");
      setEtapa(blueprint ? "resultado" : "pergunta");
    }
  }

  function atualizarTitulo(indiceEixo: number, indiceModulo: number | null, valor: string) {
    setBlueprint((atual) => {
      if (!atual) return atual;
      const copia = structuredClone(atual);
      if (indiceModulo === null) {
        copia.eixos[indiceEixo].titulo = valor;
      } else {
        copia.eixos[indiceEixo].modulos[indiceModulo].titulo = valor;
      }
      return copia;
    });
  }

  function removerModulo(indiceEixo: number, indiceModulo: number) {
    setBlueprint((atual) => {
      if (!atual) return atual;
      const copia = structuredClone(atual);
      copia.eixos[indiceEixo].modulos.splice(indiceModulo, 1);
      return copia;
    });
  }

  function removerEixo(indiceEixo: number) {
    setBlueprint((atual) => {
      if (!atual) return atual;
      const copia = structuredClone(atual);
      copia.eixos.splice(indiceEixo, 1);
      return copia;
    });
    setEixosIncluidos((atual) => atual.filter((_, indice) => indice !== indiceEixo));
  }

  if (etapa === "pergunta" || etapa === "carregando" || etapa === "erro") {
    return (
      <Card className="w-full max-w-lg space-y-5">
        <div className="space-y-1">
          <h1 className="text-2xl font-semibold text-fg">O que você quer estudar?</h1>
          <p className="text-sm text-fg-muted">
            Escreva em linguagem livre — &quot;Python para iniciante&quot;, &quot;concurso para
            Analista do Banco do Brasil&quot;, &quot;inglês&quot;, o que for.
          </p>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="assunto">Assunto</Label>
          <Input
            id="assunto"
            value={assunto}
            onChange={(event) => setAssunto(event.target.value)}
            placeholder="Ex.: programação, enfermagem, direito constitucional..."
            disabled={etapa === "carregando"}
            onKeyDown={(event) => event.key === "Enter" && handleGerar()}
          />
        </div>

        {erro ? <ErrorText>{erro}</ErrorText> : null}

        <div className="flex flex-wrap items-center gap-3">
          <Button onClick={handleGerar} disabled={etapa === "carregando" || assunto.trim().length < 2}>
            {etapa === "carregando" ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Montando estrutura...
              </>
            ) : (
              <>
                <Sparkles className="h-4 w-4" /> Gerar estrutura de estudo
              </>
            )}
          </Button>
          <Button variante="fantasma" onClick={handleComecarDoZero} disabled={etapa === "carregando"}>
            Ou comece do zero, sem sugestão
          </Button>
        </div>
      </Card>
    );
  }

  if (!blueprint || !resultado) return null;

  return (
    <div className="w-full max-w-3xl space-y-6">
      <div className="space-y-1">
        {modoEdicao ? (
          <Input
            value={blueprint.titulo}
            onChange={(event) => setBlueprint({ ...blueprint, titulo: event.target.value })}
            className="text-xl font-semibold"
          />
        ) : (
          <h1 className="break-words text-2xl font-semibold text-fg">{blueprint.titulo}</h1>
        )}
        <p className="text-sm text-fg-muted">{blueprint.descricao}</p>
        <Badge tom={resultado.origem === "CURADA" ? "sucesso" : "info"}>
          {resultado.origem === "CURADA" ? "Da biblioteca curada do Cerne" : "Gerado por IA para você"}
        </Badge>
      </div>

      <p className="text-sm text-fg-muted">
        Marque os eixos que você quer adotar. Pode adotar a trilha inteira, só
        alguns blocos, editar antes de salvar, ou ignorar tudo isso e começar
        do zero — as três opções valem igual.
      </p>

      <div className="space-y-3">
        {blueprint.eixos.map((eixo, indiceEixo) => (
          <Card key={indiceEixo} className="space-y-3">
            <div className="flex items-start gap-3">
              <input
                type="checkbox"
                className="mt-1.5 h-4 w-4 shrink-0 accent-current text-primary"
                checked={eixosIncluidos[indiceEixo] ?? true}
                onChange={(event) =>
                  setEixosIncluidos((atual) => {
                    const copia = [...atual];
                    copia[indiceEixo] = event.target.checked;
                    return copia;
                  })
                }
                aria-label={`Incluir eixo ${eixo.titulo}`}
              />
              <div className="flex-1 space-y-1">
                {modoEdicao ? (
                  <Input
                    value={eixo.titulo}
                    onChange={(event) => atualizarTitulo(indiceEixo, null, event.target.value)}
                  />
                ) : (
                  <p className="font-medium text-fg">{eixo.titulo}</p>
                )}
                <p className="text-xs text-fg-subtle">
                  {eixo.modulos.length} módulos · {contarTopicos(blueprint, indiceEixo)} tópicos
                </p>
              </div>
              {modoEdicao ? (
                <button
                  type="button"
                  onClick={() => removerEixo(indiceEixo)}
                  className="rounded-md p-1 text-fg-subtle hover:bg-danger-soft-bg hover:text-danger"
                  aria-label={`Remover eixo ${eixo.titulo}`}
                >
                  <X className="h-4 w-4" />
                </button>
              ) : null}
            </div>

            {modoEdicao ? (
              <ul className="ml-7 space-y-1.5 border-l border-border pl-4">
                {eixo.modulos.map((modulo, indiceModulo) => (
                  <li key={indiceModulo} className="flex items-center gap-2">
                    <Input
                      value={modulo.titulo}
                      onChange={(event) => atualizarTitulo(indiceEixo, indiceModulo, event.target.value)}
                      className="h-8 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() => removerModulo(indiceEixo, indiceModulo)}
                      className="shrink-0 rounded-md p-1 text-fg-subtle hover:bg-danger-soft-bg hover:text-danger"
                      aria-label={`Remover módulo ${modulo.titulo}`}
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </li>
                ))}
              </ul>
            ) : (
              <ul className="ml-7 space-y-0.5 border-l border-border pl-4 text-sm text-fg-muted">
                {eixo.modulos.map((modulo, indiceModulo) => (
                  <li key={indiceModulo}>{modulo.titulo}</li>
                ))}
              </ul>
            )}
          </Card>
        ))}
      </div>

      {erro ? <ErrorText>{erro}</ErrorText> : null}

      <div className="flex flex-wrap items-center gap-3 border-t border-border pt-5">
        <Button onClick={handleAdotar} disabled={etapa === "salvando"}>
          {etapa === "salvando" ? "Salvando..." : "Adotar estrutura selecionada"}
        </Button>
        <Button
          variante="secundaria"
          onClick={() => setModoEdicao((atual) => !atual)}
          disabled={etapa === "salvando"}
        >
          {modoEdicao ? "Concluir edição" : "Editar antes de salvar"}
        </Button>
        <Button variante="fantasma" onClick={handleComecarDoZero} disabled={etapa === "salvando"}>
          Ignorar e começar do zero
        </Button>
      </div>
      <HelperText>
        Depois de adotar, você ainda pode reordenar, renomear, remover e
        adicionar qualquer coisa na tela da trilha.
      </HelperText>
    </div>
  );
}
