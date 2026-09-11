"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import type { listarTrilhasParaVinculo } from "@/lib/notes/service";

type Trilha = Awaited<ReturnType<typeof listarTrilhasParaVinculo>>[number];

export function NotesFilterBar({ trilhas, tags }: { trilhas: Trilha[]; tags: string[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const [, iniciarTransicao] = useTransition();

  const trilhaSelecionadaId = searchParams.get("trilha") ?? "";
  const tagSelecionada = searchParams.get("tag") ?? "";
  const [busca, setBusca] = useState(searchParams.get("busca") ?? "");

  const topicosDaTrilha = useMemo(() => {
    const trilha = trilhas.find((t) => t.id === trilhaSelecionadaId);
    if (!trilha) return [];
    return trilha.axes.flatMap((eixo) =>
      eixo.modules.flatMap((modulo) =>
        modulo.topics.map((topico) => ({
          id: topico.id,
          rotulo: `${eixo.title} › ${modulo.title} › ${topico.title}`,
        }))
      )
    );
  }, [trilhas, trilhaSelecionadaId]);

  function atualizarParametro(chave: string, valor: string) {
    const params = new URLSearchParams(searchParams.toString());
    if (valor) params.set(chave, valor);
    else params.delete(chave);
    if (chave === "trilha") params.delete("topico");
    iniciarTransicao(() => router.push(`/anotacoes?${params.toString()}`));
  }

  function limpar() {
    setBusca("");
    iniciarTransicao(() => router.push("/anotacoes"));
  }

  const temFiltroAtivo = Boolean(trilhaSelecionadaId || tagSelecionada || searchParams.get("busca") || searchParams.get("topico"));

  return (
    <div className="flex flex-wrap items-center gap-2">
      <form
        className="flex items-center gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          atualizarParametro("busca", busca.trim());
        }}
      >
        <div className="relative">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-fg-subtle" />
          <Input
            value={busca}
            onChange={(event) => setBusca(event.target.value)}
            placeholder="Buscar por título..."
            className="w-56 pl-9"
            aria-label="Buscar anotações por título"
          />
        </div>
      </form>

      <select
        value={trilhaSelecionadaId}
        onChange={(event) => atualizarParametro("trilha", event.target.value)}
        aria-label="Filtrar por trilha"
        className="h-10 rounded-lg border border-border-strong bg-surface px-3 text-sm text-fg outline-none focus:border-primary"
      >
        <option value="">Todas as trilhas</option>
        {trilhas.map((trilha) => (
          <option key={trilha.id} value={trilha.id}>
            {trilha.title}
          </option>
        ))}
      </select>

      {trilhaSelecionadaId && topicosDaTrilha.length > 0 ? (
        <select
          value={searchParams.get("topico") ?? ""}
          onChange={(event) => atualizarParametro("topico", event.target.value)}
          aria-label="Filtrar por tópico"
          className="h-10 max-w-[220px] rounded-lg border border-border-strong bg-surface px-3 text-sm text-fg outline-none focus:border-primary"
        >
          <option value="">Todos os tópicos</option>
          {topicosDaTrilha.map((topico) => (
            <option key={topico.id} value={topico.id}>
              {topico.rotulo}
            </option>
          ))}
        </select>
      ) : null}

      {tags.length > 0 ? (
        <select
          value={tagSelecionada}
          onChange={(event) => atualizarParametro("tag", event.target.value)}
          aria-label="Filtrar por tag"
          className="h-10 rounded-lg border border-border-strong bg-surface px-3 text-sm text-fg outline-none focus:border-primary"
        >
          <option value="">Todas as tags</option>
          {tags.map((tag) => (
            <option key={tag} value={tag}>
              {tag}
            </option>
          ))}
        </select>
      ) : null}

      {temFiltroAtivo ? (
        <Button type="button" variante="fantasma" tamanho="sm" onClick={limpar}>
          <X className="h-4 w-4" /> Limpar filtros
        </Button>
      ) : null}
    </div>
  );
}
