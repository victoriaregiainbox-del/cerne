"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useSession } from "next-auth/react";
import { ArrowLeftRight, Copy, Check, Languages, Loader2, Volume2, History, BookMarked } from "lucide-react";

import { Dialog, DialogTrigger, DialogContent } from "@/components/ui/dialog";
import { cn } from "@/lib/cn";
import { buscarTraducaoPalavra, buscarTraducaoTexto, falarEmIngles } from "@/lib/translation/client";
import type { Idioma } from "@/lib/translation/types";

const CHAVE_HISTORICO = "cerne-tradutor-historico";
const TAMANHO_MAXIMO_HISTORICO = 10;
const ATRASO_DEBOUNCE_MS = 500;

type Direcao = "en-pt" | "pt-en";

interface ItemHistorico {
  entrada: string;
  saida: string;
  direcao: Direcao;
}

function lerHistorico(): ItemHistorico[] {
  try {
    const bruto = localStorage.getItem(CHAVE_HISTORICO);
    return bruto ? (JSON.parse(bruto) as ItemHistorico[]) : [];
  } catch {
    return [];
  }
}

function salvarNoHistorico(item: ItemHistorico) {
  try {
    const atual = lerHistorico().filter((i) => i.entrada !== item.entrada || i.direcao !== item.direcao);
    const novo = [item, ...atual].slice(0, TAMANHO_MAXIMO_HISTORICO);
    localStorage.setItem(CHAVE_HISTORICO, JSON.stringify(novo));
    return novo;
  } catch {
    return lerHistorico();
  }
}

export function TranslatorPanelButton() {
  const { status } = useSession();
  const [aberto, setAberto] = useState(false);
  const [direcao, setDirecao] = useState<Direcao>("en-pt");
  const [entrada, setEntrada] = useState("");
  const [saida, setSaida] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [erro, setErro] = useState<string | null>(null);
  const [copiado, setCopiado] = useState(false);
  const [historico, setHistorico] = useState<ItemHistorico[]>([]);
  const idChamadaRef = useRef(0);

  useEffect(() => {
    if (aberto) queueMicrotask(() => setHistorico(lerHistorico()));
  }, [aberto]);

  // Atalho de teclado (Ctrl/Cmd+Shift+L) — "L" de "Language", complementar ao
  // botão fixo no cabeçalho. Ctrl+K já é usado pela busca global.
  useEffect(() => {
    if (status !== "authenticated") return;
    function aoTeclar(evento: KeyboardEvent) {
      if (evento.key.toLowerCase() === "l" && evento.shiftKey && (evento.metaKey || evento.ctrlKey)) {
        evento.preventDefault();
        setAberto(true);
      }
    }
    window.addEventListener("keydown", aoTeclar);
    return () => window.removeEventListener("keydown", aoTeclar);
  }, [status]);

  useEffect(() => {
    const texto = entrada.trim();
    if (!texto) {
      queueMicrotask(() => {
        setSaida("");
        setErro(null);
        setCarregando(false);
      });
      return;
    }

    const idDestaChamada = ++idChamadaRef.current;
    const [idiomaOrigem, idiomaDestino] = direcao.split("-") as [Idioma, Idioma];

    const temporizador = setTimeout(async () => {
      setCarregando(true);
      setErro(null);
      try {
        const resultado = texto.includes(" ")
          ? await buscarTraducaoTexto(texto, idiomaOrigem, idiomaDestino)
          : await buscarTraducaoPalavra(texto, idiomaOrigem, idiomaDestino).then((r) => ({
              traducao: r.traducaoPrincipal,
            }));
        if (idChamadaRef.current !== idDestaChamada) return;
        setSaida(resultado.traducao);
        setHistorico(salvarNoHistorico({ entrada: texto, saida: resultado.traducao, direcao }));
      } catch (erroCapturado) {
        if (idChamadaRef.current !== idDestaChamada) return;
        setErro(erroCapturado instanceof Error ? erroCapturado.message : "Não deu para traduzir agora.");
      } finally {
        if (idChamadaRef.current === idDestaChamada) setCarregando(false);
      }
    }, ATRASO_DEBOUNCE_MS);

    return () => clearTimeout(temporizador);
  }, [entrada, direcao]);

  if (status !== "authenticated") return null;

  function inverterDirecao() {
    setDirecao((atual) => (atual === "en-pt" ? "pt-en" : "en-pt"));
    setEntrada(saida);
    setSaida(entrada);
  }

  async function copiarSaida() {
    if (!saida) return;
    try {
      await navigator.clipboard.writeText(saida);
      setCopiado(true);
      setTimeout(() => setCopiado(false), 1500);
    } catch {
      // Sem permissão de área de transferência — o texto continua selecionável manualmente.
    }
  }

  function pronunciar() {
    const textoEmIngles = direcao === "en-pt" ? entrada : saida;
    if (textoEmIngles.trim()) falarEmIngles(textoEmIngles);
  }

  function usarHistorico(item: ItemHistorico) {
    setDirecao(item.direcao);
    setEntrada(item.entrada);
    setSaida(item.saida);
  }

  function aoMudarAberto(novoAberto: boolean) {
    setAberto(novoAberto);
    if (!novoAberto) {
      setEntrada("");
      setSaida("");
      setErro(null);
    }
  }

  return (
    <Dialog open={aberto} onOpenChange={aoMudarAberto}>
      <DialogTrigger asChild>
        <button
          type="button"
          className="rounded-md p-2.5 text-fg-muted hover:bg-bg-subtle hover:text-fg lg:p-1.5"
          aria-label="Tradutor inglês-português"
          title="Tradutor (Ctrl+Shift+L)"
        >
          <Languages className="h-4 w-4" />
        </button>
      </DialogTrigger>

      <DialogContent titulo="Tradutor" descricao="Inglês ↔ português do Brasil" className="max-w-lg">
        <div className="space-y-4">
          <div className="flex items-center justify-center gap-3 text-sm font-medium text-fg-muted">
            <span className={direcao === "en-pt" ? "text-fg" : undefined}>Inglês</span>
            <button
              type="button"
              onClick={inverterDirecao}
              aria-label="Inverter direção da tradução"
              title="Inverter direção"
              className="rounded-full border border-border p-1.5 text-fg-muted hover:bg-bg-subtle hover:text-fg"
            >
              <ArrowLeftRight className="h-3.5 w-3.5" />
            </button>
            <span className={direcao === "pt-en" ? "text-fg" : undefined}>Português</span>
          </div>

          <textarea
            autoFocus
            value={entrada}
            onChange={(evento) => setEntrada(evento.target.value)}
            placeholder={direcao === "en-pt" ? "Digite ou cole um texto em inglês..." : "Digite ou cole um texto em português..."}
            rows={3}
            className="w-full resize-none rounded-lg border border-border-strong bg-surface px-3 py-2 text-sm text-fg outline-none placeholder:text-fg-subtle focus:border-primary focus:ring-2 focus:ring-primary-soft-bg"
          />

          <div className="relative rounded-lg border border-border bg-bg-subtle px-3 py-2 text-sm text-fg">
            {carregando ? (
              <span className="flex items-center gap-2 text-fg-subtle">
                <Loader2 className="h-4 w-4 animate-spin" /> Traduzindo...
              </span>
            ) : erro ? (
              <span className="text-danger-soft-fg">{erro}</span>
            ) : saida ? (
              <span>{saida}</span>
            ) : (
              <span className="text-fg-subtle">A tradução aparece aqui.</span>
            )}

            {saida && !carregando && !erro ? (
              <div className="mt-2 flex items-center gap-1">
                <button
                  type="button"
                  onClick={pronunciar}
                  aria-label="Ouvir pronúncia"
                  title="Ouvir pronúncia"
                  className="rounded-md p-1.5 text-fg-muted hover:bg-surface hover:text-fg"
                >
                  <Volume2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={copiarSaida}
                  aria-label="Copiar tradução"
                  title="Copiar tradução"
                  className="rounded-md p-1.5 text-fg-muted hover:bg-surface hover:text-fg"
                >
                  {copiado ? <Check className="h-4 w-4 text-success-soft-fg" /> : <Copy className="h-4 w-4" />}
                </button>
              </div>
            ) : null}
          </div>

          {historico.length > 0 ? (
            <div className="space-y-1.5 border-t border-border pt-3">
              <p className="flex items-center gap-1.5 text-xs font-medium uppercase tracking-wide text-fg-subtle">
                <History className="h-3.5 w-3.5" /> Pesquisas recentes
              </p>
              <ul className="max-h-32 space-y-0.5 overflow-y-auto scrollbar-tema">
                {historico.map((item, indice) => (
                  <li key={`${item.entrada}-${item.direcao}-${indice}`}>
                    <button
                      type="button"
                      onClick={() => usarHistorico(item)}
                      className={cn(
                        "block w-full truncate rounded-md px-2 py-1 text-left text-xs text-fg-muted hover:bg-bg-subtle hover:text-fg"
                      )}
                    >
                      {item.entrada} <span className="text-fg-subtle">→</span> {item.saida}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          <Link
            href="/vocabulario"
            onClick={() => setAberto(false)}
            className="flex items-center gap-1.5 border-t border-border pt-3 text-xs font-medium text-primary hover:underline"
          >
            <BookMarked className="h-3.5 w-3.5" /> Ver meu vocabulário salvo
          </Link>
        </div>
      </DialogContent>
    </Dialog>
  );
}
