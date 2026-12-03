"use client";

import { SELECT_VAZIO, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/cn";
import type { OpcaoQuestao, OpcoesAssociacao } from "./rotulos";

export interface QuestaoParaResponder {
  id: string;
  tipo: string;
  opcoes: unknown;
}

// Depois que a prova é corrigida, cada questão recebe o gabarito e se a
// pessoa acertou — a área de resposta passa a pintar de verde/vermelho.
export interface ResultadoDaResposta {
  acertou: boolean;
  correta: unknown;
}

const BASE_OPCAO =
  "flex items-center gap-2.5 rounded-lg border px-3 py-2 text-sm text-fg";

function classeDaOpcao(estado: "neutro" | "certa" | "errada") {
  if (estado === "certa") return "border-success bg-success-soft-bg text-success-soft-fg";
  if (estado === "errada") return "border-danger bg-danger-soft-bg text-danger-soft-fg";
  return "border-border-strong has-[:checked]:border-primary has-[:checked]:bg-primary-soft-bg";
}

// Decide a cor de uma opção marcável depois da correção: a opção certa fica
// verde (sempre, para a pessoa ver qual era) e a escolhida errada, vermelha.
function estadoDaOpcao(resultado: ResultadoDaResposta | undefined, valor: unknown, marcada: boolean) {
  if (!resultado) return "neutro" as const;
  if (valor === resultado.correta) return "certa" as const;
  if (marcada) return "errada" as const;
  return "neutro" as const;
}

// Campos de resposta de uma questão (os 4 tipos). Usado no simulado (uma
// questão por vez) e na prova da página de questões (todas juntas).
export function AreaResposta({
  questao,
  resposta,
  onMudar,
  desabilitado,
  resultado,
}: {
  questao: QuestaoParaResponder;
  resposta: unknown;
  onMudar: (valor: unknown) => void;
  desabilitado: boolean;
  resultado?: ResultadoDaResposta;
}) {
  if (questao.tipo === "MULTIPLA_ESCOLHA") {
    const opcoes = (questao.opcoes as OpcaoQuestao[]) ?? [];
    return (
      <div className="space-y-2">
        {opcoes.map((opcao) => (
          <label
            key={opcao.id}
            className={cn(BASE_OPCAO, classeDaOpcao(estadoDaOpcao(resultado, opcao.id, resposta === opcao.id)))}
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
            className={cn(
              BASE_OPCAO,
              "flex-1 justify-center",
              classeDaOpcao(estadoDaOpcao(resultado, opcao.valor, resposta === opcao.valor))
            )}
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
        aria-label="Sua resposta"
        placeholder="Digite sua resposta"
        value={typeof resposta === "string" ? resposta : ""}
        onChange={(event) => onMudar(event.target.value)}
        disabled={desabilitado}
        className={cn(
          "w-full rounded-lg border bg-surface px-3 py-2 text-sm text-fg outline-none focus:border-primary",
          resultado
            ? resultado.acertou
              ? "border-success bg-success-soft-bg"
              : "border-danger bg-danger-soft-bg"
            : "border-border-strong"
        )}
      />
    );
  }

  if (questao.tipo === "ASSOCIACAO") {
    const opcoes = (questao.opcoes as OpcoesAssociacao) ?? { esquerda: [], direita: [] };
    const pares = (resposta as Record<string, string>) ?? {};
    const gabarito = (resultado?.correta as Record<string, string> | undefined) ?? {};

    return (
      <div className="space-y-2">
        {opcoes.esquerda.map((item) => {
          const certo = resultado ? (pares[item.id] ?? "") === gabarito[item.id] : null;
          return (
            <div key={item.id} className="flex flex-col gap-1.5 text-sm sm:flex-row sm:items-center sm:gap-2">
              <span className="text-fg sm:w-1/2">{item.texto}</span>
              <Select
                value={pares[item.id] || SELECT_VAZIO}
                onValueChange={(valor) => onMudar({ ...pares, [item.id]: valor === SELECT_VAZIO ? "" : valor })}
                disabled={desabilitado}
              >
                <SelectTrigger
                  className={cn(
                    "sm:w-1/2",
                    certo === true && "border-success bg-success-soft-bg",
                    certo === false && "border-danger bg-danger-soft-bg"
                  )}
                  aria-label={`Par de ${item.texto}`}
                >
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
          );
        })}
      </div>
    );
  }

  return null;
}
