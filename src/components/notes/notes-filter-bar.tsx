"use client";

import { useMemo, useState, useTransition } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Search, X } from "lucide-react";

import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { SELECT_VAZIO, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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

      <Select
        value={trilhaSelecionadaId || SELECT_VAZIO}
        onValueChange={(valor) => atualizarParametro("trilha", valor === SELECT_VAZIO ? "" : valor)}
      >
        <SelectTrigger className="h-10 w-auto" aria-label="Filtrar por trilha">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          <SelectItem value={SELECT_VAZIO}>Todas as trilhas</SelectItem>
          {trilhas.map((trilha) => (
            <SelectItem key={trilha.id} value={trilha.id}>
              {trilha.title}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      {trilhaSelecionadaId && topicosDaTrilha.length > 0 ? (
        <Select
          value={searchParams.get("topico") || SELECT_VAZIO}
          onValueChange={(valor) => atualizarParametro("topico", valor === SELECT_VAZIO ? "" : valor)}
        >
          <SelectTrigger className="h-10 w-auto max-w-[220px]" aria-label="Filtrar por tópico">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={SELECT_VAZIO}>Todos os tópicos</SelectItem>
            {topicosDaTrilha.map((topico) => (
              <SelectItem key={topico.id} value={topico.id}>
                {topico.rotulo}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : null}

      {tags.length > 0 ? (
        <Select
          value={tagSelecionada || SELECT_VAZIO}
          onValueChange={(valor) => atualizarParametro("tag", valor === SELECT_VAZIO ? "" : valor)}
        >
          <SelectTrigger className="h-10 w-auto" aria-label="Filtrar por tag">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={SELECT_VAZIO}>Todas as tags</SelectItem>
            {tags.map((tag) => (
              <SelectItem key={tag} value={tag}>
                {tag}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : null}

      {temFiltroAtivo ? (
        <Button type="button" variante="fantasma" tamanho="sm" onClick={limpar}>
          <X className="h-4 w-4" /> Limpar filtros
        </Button>
      ) : null}
    </div>
  );
}
