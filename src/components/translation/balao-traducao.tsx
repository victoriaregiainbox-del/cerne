"use client";

import type { CSSProperties } from "react";
import { Loader2, Volume2, Bookmark, BookmarkCheck, X } from "lucide-react";

import { cn } from "@/lib/cn";
import type { ResultadoTraducaoPalavra, ResultadoTraducaoTexto } from "@/lib/translation/types";

interface BalaoPalavraProps {
  tipo: "palavra";
  textoOriginal: string;
  carregando: boolean;
  erro: string | null;
  resultado: ResultadoTraducaoPalavra | null;
  salvo: boolean;
  onPronunciar: () => void;
  onSalvar: () => void;
  onFechar: () => void;
}

interface BalaoTextoProps {
  tipo: "texto";
  textoOriginal: string;
  carregando: boolean;
  erro: string | null;
  resultado: ResultadoTraducaoTexto | null;
  onPronunciar: () => void;
  onFechar: () => void;
}

type BalaoTraducaoProps = (BalaoPalavraProps | BalaoTextoProps) & {
  style: CSSProperties;
  onMouseEnter?: () => void;
  onMouseLeave?: () => void;
};

export function BalaoTraducao(props: BalaoTraducaoProps) {
  const { style, onMouseEnter, onMouseLeave, carregando, erro, onFechar } = props;

  return (
    <div
      role="status"
      onMouseEnter={onMouseEnter}
      onMouseLeave={onMouseLeave}
      style={style}
      className="fixed z-[70] w-72 animate-in fade-in-0 zoom-in-95 rounded-xl border border-border bg-surface p-3 shadow-xl duration-150"
    >
      <button
        type="button"
        onClick={onFechar}
        aria-label="Fechar tradução"
        className="absolute right-2 top-2 rounded-md p-1 text-fg-subtle hover:bg-bg-subtle hover:text-fg"
      >
        <X className="h-3.5 w-3.5" />
      </button>

      {carregando ? (
        <div className="flex items-center gap-2 py-2 pr-6 text-sm text-fg-subtle">
          <Loader2 className="h-4 w-4 animate-spin" /> Traduzindo...
        </div>
      ) : erro ? (
        <p className="py-2 pr-6 text-sm text-danger-soft-fg">{erro}</p>
      ) : props.tipo === "palavra" ? (
        <ConteudoPalavra {...props} />
      ) : (
        <ConteudoTexto {...props} />
      )}
    </div>
  );
}

function ConteudoPalavra({
  resultado,
  salvo,
  onPronunciar,
  onSalvar,
}: Omit<BalaoPalavraProps, "carregando" | "erro" | "onFechar" | "textoOriginal">) {
  if (!resultado) return null;

  return (
    <div className="space-y-2 pr-5">
      <div className="flex items-start justify-between gap-2">
        <div>
          <p className="text-base font-semibold text-fg">{resultado.traducaoPrincipal}</p>
          <p className="text-xs font-medium uppercase tracking-wide text-fg-subtle">
            {resultado.classeGramatical}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            onClick={onPronunciar}
            aria-label="Ouvir pronúncia"
            title="Ouvir pronúncia"
            className="rounded-md p-1.5 text-fg-muted hover:bg-bg-subtle hover:text-fg"
          >
            <Volume2 className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={onSalvar}
            disabled={salvo}
            aria-label={salvo ? "Palavra salva no vocabulário" : "Salvar palavra no vocabulário"}
            title={salvo ? "Salva no vocabulário" : "Salvar no vocabulário"}
            className={cn(
              "rounded-md p-1.5 hover:bg-bg-subtle",
              salvo ? "text-success-soft-fg" : "text-fg-muted hover:text-fg"
            )}
          >
            {salvo ? <BookmarkCheck className="h-4 w-4" /> : <Bookmark className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {resultado.alternativas.length > 0 ? (
        <p className="text-xs text-fg-muted">
          <span className="text-fg-subtle">também pode ser: </span>
          {resultado.alternativas.join(", ")}
        </p>
      ) : null}

      {resultado.exemplo ? <p className="text-xs italic text-fg-subtle">&ldquo;{resultado.exemplo}&rdquo;</p> : null}
    </div>
  );
}

function ConteudoTexto({
  resultado,
  onPronunciar,
}: Omit<BalaoTextoProps, "carregando" | "erro" | "onFechar" | "textoOriginal">) {
  if (!resultado) return null;

  return (
    <div className="flex items-start justify-between gap-2 pr-5">
      <p className="text-sm text-fg">{resultado.traducao}</p>
      <button
        type="button"
        onClick={onPronunciar}
        aria-label="Ouvir pronúncia"
        title="Ouvir pronúncia"
        className="shrink-0 rounded-md p-1.5 text-fg-muted hover:bg-bg-subtle hover:text-fg"
      >
        <Volume2 className="h-4 w-4" />
      </button>
    </div>
  );
}
