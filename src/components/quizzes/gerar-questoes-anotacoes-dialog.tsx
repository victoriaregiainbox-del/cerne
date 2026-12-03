"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { CheckCircle2, Loader2, NotebookPen } from "lucide-react";

import { Button, buttonClasses } from "@/components/ui/button";
import { Dialog, DialogTrigger, DialogContent } from "@/components/ui/dialog";
import { ErrorText, HelperText, Label } from "@/components/ui/input";
import { SELECT_VAZIO, Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { cn } from "@/lib/cn";
import { gerarQuestoesDasAnotacoesAction } from "@/lib/quizzes/actions";

const QUANTIDADES = [5, 10, 15] as const;
type Quantidade = (typeof QUANTIDADES)[number];

interface Resumo {
  quantidade: number;
  anotacoesUsadas: number;
  truncado: boolean;
}

function textoAnotacoes(quantidade: number) {
  return quantidade === 1 ? "1 anotação" : `${quantidade} anotações`;
}

// Gera questões de revisão a partir do TEXTO das anotações da pessoa — da
// trilha inteira ou de um módulo. Diferente do "Gerar questões com IA" (que
// parte só dos títulos dos tópicos do módulo), aqui a IA lê o que a pessoa
// escreveu, então funciona mesmo numa trilha sem módulos cadastrados.
export function GerarQuestoesAnotacoesDialog({
  trackId,
  modulos,
  totalAnotacoes,
  anotacoesPorModulo,
}: {
  trackId: string;
  modulos: { id: string; title: string }[];
  totalAnotacoes: number;
  anotacoesPorModulo: Record<string, number>;
}) {
  const router = useRouter();
  const [aberto, setAberto] = useState(false);
  const [escopo, setEscopo] = useState(SELECT_VAZIO);
  const [quantidade, setQuantidade] = useState<Quantidade>(10);
  const [gerando, setGerando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [resumo, setResumo] = useState<Resumo | null>(null);

  const semAnotacoes = totalAnotacoes === 0;
  const modulosComAnotacao = modulos.filter((modulo) => (anotacoesPorModulo[modulo.id] ?? 0) > 0);

  function aoMudarAbertura(proximo: boolean) {
    // Fechar no meio da geração perderia o resultado sem aviso — a chamada
    // continua no servidor, então o diálogo só fecha quando termina.
    if (gerando) return;
    setAberto(proximo);
    if (proximo) {
      setErro(null);
      setResumo(null);
    }
  }

  async function gerar() {
    setGerando(true);
    setErro(null);
    const resultado = await gerarQuestoesDasAnotacoesAction(trackId, {
      moduleId: escopo === SELECT_VAZIO ? undefined : escopo,
      quantidade,
    });
    setGerando(false);

    if (!resultado.ok) {
      setErro(resultado.erro);
      return;
    }
    setResumo({
      quantidade: resultado.quantidade,
      anotacoesUsadas: resultado.anotacoesUsadas,
      truncado: resultado.truncado,
    });
    router.refresh();
  }

  return (
    <Dialog open={aberto} onOpenChange={aoMudarAbertura}>
      <DialogTrigger asChild>
        <button type="button" className={buttonClasses("secundaria", "md")}>
          <NotebookPen className="h-4 w-4" /> Gerar com base nas anotações
        </button>
      </DialogTrigger>
      <DialogContent
        titulo="Gerar questões com base nas anotações"
        descricao="A IA lê o que você escreveu nas suas anotações e cria questões de revisão sobre isso."
      >
        {resumo ? (
          <div className="space-y-4">
            <div className="flex items-start gap-2.5 rounded-lg bg-success-soft-bg px-3 py-3 text-sm text-success-soft-fg">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
              <p>
                Pronto! Criei {resumo.quantidade} {resumo.quantidade === 1 ? "questão" : "questões"} a partir de{" "}
                {textoAnotacoes(resumo.anotacoesUsadas)}. Elas já estão na lista — você pode editar ou apagar qualquer
                uma.
              </p>
            </div>
            {resumo.truncado ? (
              <HelperText>
                Algumas anotações eram muito longas (ou numerosas) e só o começo delas foi lido. Gere de novo
                escolhendo um módulo para cobrir o resto.
              </HelperText>
            ) : null}
            <div className="flex flex-wrap justify-end gap-2">
              <Button variante="secundaria" onClick={() => setAberto(false)}>
                Fechar
              </Button>
              <Link
                href={`/trilhas/${trackId}/questoes`}
                onClick={() => setAberto(false)}
                className={buttonClasses("primaria", "md")}
              >
                Responder agora
              </Link>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {semAnotacoes ? (
              <p className="rounded-lg bg-warning-soft-bg px-3 py-3 text-sm text-warning-soft-fg">
                Você ainda não tem anotações nesta trilha. Escreva algumas na aba de anotações do curso e volte aqui.
              </p>
            ) : null}

            <div className="space-y-1.5">
              <Label htmlFor="escopo-questoes-anotacoes">De quais anotações?</Label>
              <Select value={escopo} onValueChange={setEscopo} disabled={gerando || semAnotacoes}>
                <SelectTrigger id="escopo-questoes-anotacoes">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value={SELECT_VAZIO}>Todas as anotações da trilha ({totalAnotacoes})</SelectItem>
                  {modulosComAnotacao.map((modulo) => (
                    <SelectItem key={modulo.id} value={modulo.id}>
                      {modulo.title} ({anotacoesPorModulo[modulo.id]})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1.5">
              <Label id="rotulo-quantidade-questoes">Quantas questões?</Label>
              <div role="radiogroup" aria-labelledby="rotulo-quantidade-questoes" className="flex gap-2">
                {QUANTIDADES.map((opcao) => (
                  <button
                    key={opcao}
                    type="button"
                    role="radio"
                    aria-checked={quantidade === opcao}
                    disabled={gerando || semAnotacoes}
                    onClick={() => setQuantidade(opcao)}
                    className={cn(
                      "h-10 min-w-14 rounded-lg border px-4 text-sm font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60",
                      quantidade === opcao
                        ? "border-primary bg-primary-soft-bg text-primary-soft-fg"
                        : "border-border-strong bg-surface text-fg hover:bg-bg-subtle"
                    )}
                  >
                    {opcao}
                  </button>
                ))}
              </div>
              <HelperText>Se as anotações forem curtas, a IA cria menos para não repetir perguntas.</HelperText>
            </div>

            {erro ? <ErrorText>{erro}</ErrorText> : null}

            <div className="flex flex-wrap items-center justify-end gap-3">
              {gerando ? (
                <span className="text-sm text-fg-muted" role="status">
                  Lendo suas anotações… pode levar até um minuto.
                </span>
              ) : null}
              <Button onClick={gerar} disabled={gerando || semAnotacoes}>
                {gerando ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
                Gerar questões
              </Button>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}
