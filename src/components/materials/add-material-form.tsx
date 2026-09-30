"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import { FileUp, Link2, Loader2, Plus, X } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input, Label, ErrorText, HelperText } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/cn";
import { criarMaterialComArquivoAction, criarMaterialComLinkAction } from "@/lib/materials/actions";
import type { AlvoMaterial } from "@/lib/materials/service";

type Modo = "link" | "arquivo";
type TipoArquivo = "PDF" | "IMAGEM";

export function AddMaterialForm({ alvo, onCriado }: { alvo: AlvoMaterial; onCriado?: () => void }) {
  const router = useRouter();
  const [aberto, setAberto] = useState(false);
  const [modo, setModo] = useState<Modo>("link");
  const [tipoArquivo, setTipoArquivo] = useState<TipoArquivo>("PDF");
  const [titulo, setTitulo] = useState("");
  const [descricao, setDescricao] = useState("");
  const [url, setUrl] = useState("");
  const [arquivo, setArquivo] = useState<File | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);

  function limparEFechar() {
    setTitulo("");
    setDescricao("");
    setUrl("");
    setArquivo(null);
    setErro(null);
    setAberto(false);
  }

  async function enviar(event: FormEvent) {
    event.preventDefault();
    if (!titulo.trim()) {
      setErro("Dê um título para o material.");
      return;
    }

    setErro(null);
    setEnviando(true);
    try {
      if (modo === "link") {
        if (!url.trim()) {
          setErro("Informe o endereço do link.");
          return;
        }
        await criarMaterialComLinkAction(alvo, {
          titulo: titulo.trim(),
          descricao: descricao.trim() || undefined,
          url: url.trim(),
        });
      } else {
        if (!arquivo) {
          setErro("Selecione um arquivo para enviar.");
          return;
        }
        const formData = new FormData();
        formData.set("tipo", tipoArquivo);
        formData.set("titulo", titulo.trim());
        if (descricao.trim()) formData.set("descricao", descricao.trim());
        formData.set("arquivo", arquivo);
        await criarMaterialComArquivoAction(alvo, formData);
      }

      limparEFechar();
      onCriado?.();
      router.refresh();
    } catch (erroEnvio) {
      setErro(erroEnvio instanceof Error ? erroEnvio.message : "Não foi possível adicionar o material.");
    } finally {
      setEnviando(false);
    }
  }

  if (!aberto) {
    return (
      <Button variante="fantasma" tamanho="sm" onClick={() => setAberto(true)}>
        <Plus className="h-4 w-4" /> Adicionar material
      </Button>
    );
  }

  return (
    <form onSubmit={enviar} className="space-y-3 rounded-lg border border-border bg-bg-subtle p-3">
      <div className="inline-flex rounded-lg border border-border-strong bg-surface p-0.5">
        <button
          type="button"
          onClick={() => setModo("link")}
          className={cn(
            "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium",
            modo === "link" ? "bg-primary text-primary-fg" : "text-fg-muted hover:text-fg"
          )}
        >
          <Link2 className="h-3.5 w-3.5" /> Link
        </button>
        <button
          type="button"
          onClick={() => setModo("arquivo")}
          className={cn(
            "flex items-center gap-1.5 rounded-md px-3 py-1.5 text-sm font-medium",
            modo === "arquivo" ? "bg-primary text-primary-fg" : "text-fg-muted hover:text-fg"
          )}
        >
          <FileUp className="h-3.5 w-3.5" /> Arquivo
        </button>
      </div>

      <div className="space-y-1.5">
        <Label htmlFor="titulo-material">Título</Label>
        <Input
          id="titulo-material"
          value={titulo}
          onChange={(event) => setTitulo(event.target.value)}
          placeholder="Ex.: Slides da aula 3"
          className="h-9 text-sm"
        />
      </div>

      {modo === "link" ? (
        <div className="space-y-1.5">
          <Label htmlFor="url-material">Endereço (URL)</Label>
          <Input
            id="url-material"
            value={url}
            onChange={(event) => setUrl(event.target.value)}
            placeholder="https://..."
            className="h-9 text-sm"
          />
        </div>
      ) : (
        <div className="space-y-1.5">
          <Label htmlFor="arquivo-material">Arquivo</Label>
          <div className="flex items-center gap-2">
            <Select value={tipoArquivo} onValueChange={(valor) => setTipoArquivo(valor as TipoArquivo)}>
              <SelectTrigger className="h-9 w-28" aria-label="Tipo de arquivo">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="PDF">PDF</SelectItem>
                <SelectItem value="IMAGEM">Imagem</SelectItem>
              </SelectContent>
            </Select>
            <input
              id="arquivo-material"
              type="file"
              accept={tipoArquivo === "PDF" ? "application/pdf" : "image/png,image/jpeg,image/webp"}
              onChange={(event) => setArquivo(event.target.files?.[0] ?? null)}
              className="flex-1 text-sm text-fg-muted file:mr-3 file:rounded-lg file:border-0 file:bg-surface file:px-3 file:py-1.5 file:text-sm file:font-medium file:text-fg file:hover:bg-bg-subtle"
            />
          </div>
          <HelperText>
            {tipoArquivo === "PDF" ? "Só arquivos PDF." : "PNG, JPEG ou WEBP."} Tamanho máximo: 15MB.
          </HelperText>
        </div>
      )}

      <div className="space-y-1.5">
        <Label htmlFor="descricao-material">Descrição (opcional)</Label>
        <Input
          id="descricao-material"
          value={descricao}
          onChange={(event) => setDescricao(event.target.value)}
          className="h-9 text-sm"
        />
      </div>

      {erro ? <ErrorText>{erro}</ErrorText> : null}

      <div className="flex gap-2">
        <Button type="submit" tamanho="sm" disabled={enviando}>
          {enviando ? <Loader2 className="h-4 w-4 animate-spin" /> : <Plus className="h-4 w-4" />}
          {enviando ? "Enviando..." : "Adicionar"}
        </Button>
        <Button type="button" variante="fantasma" tamanho="sm" onClick={limparEFechar} disabled={enviando}>
          <X className="h-4 w-4" /> Cancelar
        </Button>
      </div>
    </form>
  );
}
