"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { Button } from "@/components/ui/button";
import { Input, Label, HelperText } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { criarFlashcardAction } from "@/lib/flashcards/actions";

type TipoFlashcard = "BASICO" | "CLOZE" | "IMAGEM" | "CODIGO";

const RESUMO_TIPO: Record<TipoFlashcard, string> = {
  BASICO: "Frente e verso simples.",
  CLOZE: 'Escreva a frase com "___" no lugar da lacuna. O verso é só a resposta que preenche a lacuna.',
  IMAGEM: "A frente pode ter uma pergunta; a imagem aparece junto.",
  CODIGO: "Frente e verso são mostrados como código, com destaque de sintaxe.",
};

export function NovoFlashcardForm({ trackId, deckId }: { trackId: string; deckId: string }) {
  const router = useRouter();
  const [tipo, setTipo] = useState<TipoFlashcard>("BASICO");
  const [frente, setFrente] = useState("");
  const [verso, setVerso] = useState("");
  const [linguagem, setLinguagem] = useState("javascript");
  const [urlImagem, setUrlImagem] = useState("");
  const [salvando, setSalvando] = useState(false);

  async function criar() {
    if (!frente.trim() || !verso.trim()) return;
    setSalvando(true);
    try {
      await criarFlashcardAction(trackId, deckId, {
        tipo,
        frente: frente.trim(),
        verso: verso.trim(),
        linguagemCodigo: tipo === "CODIGO" ? linguagem : undefined,
        urlImagem: tipo === "IMAGEM" && urlImagem.trim() ? urlImagem.trim() : undefined,
      });
      setFrente("");
      setVerso("");
      router.refresh();
    } finally {
      setSalvando(false);
    }
  }

  return (
    <div className="space-y-4 rounded-xl border border-border bg-surface p-4 shadow-sm">
      <Tabs value={tipo} onValueChange={(v) => setTipo(v as TipoFlashcard)}>
        <TabsList>
          <TabsTrigger value="BASICO">Básico</TabsTrigger>
          <TabsTrigger value="CLOZE">Lacuna</TabsTrigger>
          <TabsTrigger value="IMAGEM">Imagem</TabsTrigger>
          <TabsTrigger value="CODIGO">Código</TabsTrigger>
        </TabsList>
      </Tabs>
      <HelperText>{RESUMO_TIPO[tipo]}</HelperText>

      <div className="space-y-1.5">
        <Label htmlFor="frente-cartao">{tipo === "CLOZE" ? "Frase com lacuna" : "Frente"}</Label>
        {tipo === "CODIGO" ? (
          <textarea
            id="frente-cartao"
            value={frente}
            onChange={(event) => setFrente(event.target.value)}
            rows={4}
            className="w-full rounded-lg border border-border-strong bg-bg-subtle px-3 py-2 font-mono text-sm text-fg outline-none focus:border-primary"
          />
        ) : (
          <textarea
            id="frente-cartao"
            value={frente}
            onChange={(event) => setFrente(event.target.value)}
            rows={2}
            placeholder={tipo === "CLOZE" ? "A capital da França é ___." : undefined}
            className="w-full rounded-lg border border-border-strong bg-surface px-3 py-2 text-sm text-fg outline-none focus:border-primary"
          />
        )}
      </div>

      {tipo === "IMAGEM" ? (
        <div className="space-y-1.5">
          <Label htmlFor="url-imagem">Endereço da imagem</Label>
          <Input
            id="url-imagem"
            value={urlImagem}
            onChange={(event) => setUrlImagem(event.target.value)}
            placeholder="https://..."
          />
        </div>
      ) : null}

      {tipo === "CODIGO" ? (
        <div className="space-y-1.5">
          <Label htmlFor="linguagem-codigo">Linguagem</Label>
          <Input
            id="linguagem-codigo"
            value={linguagem}
            onChange={(event) => setLinguagem(event.target.value)}
            placeholder="javascript, python, sql..."
          />
        </div>
      ) : null}

      <div className="space-y-1.5">
        <Label htmlFor="verso-cartao">{tipo === "CLOZE" ? "Resposta da lacuna" : "Verso"}</Label>
        {tipo === "CODIGO" ? (
          <textarea
            id="verso-cartao"
            value={verso}
            onChange={(event) => setVerso(event.target.value)}
            rows={4}
            className="w-full rounded-lg border border-border-strong bg-bg-subtle px-3 py-2 font-mono text-sm text-fg outline-none focus:border-primary"
          />
        ) : (
          <textarea
            id="verso-cartao"
            value={verso}
            onChange={(event) => setVerso(event.target.value)}
            rows={2}
            className="w-full rounded-lg border border-border-strong bg-surface px-3 py-2 text-sm text-fg outline-none focus:border-primary"
          />
        )}
      </div>

      <Button onClick={criar} disabled={salvando || !frente.trim() || !verso.trim()}>
        {salvando ? "Adicionando..." : "Adicionar flashcard"}
      </Button>
    </div>
  );
}
