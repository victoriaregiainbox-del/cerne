"use client";

import { useEffect, useState } from "react";
import { Check, Pencil, Plus, Trash2, X } from "lucide-react";

import { cn } from "@/lib/cn";
import { hexParaRgba, normalizarHex } from "@/lib/design/color";
import {
  adicionarCorNaPaletaAction,
  criarPaletaAction,
  excluirPaletaAction,
  listarPaletasAction,
  removerCorDaPaletaAction,
  renomearPaletaAction,
  type PaletaDeCores,
  type ResultadoPaleta,
} from "@/lib/palettes/actions";
import { MAX_CORES_POR_PALETA } from "@/lib/validation/palettes";

// Lista da última consulta, reaproveitada ao reabrir o popover — as paletas
// aparecem na hora e a busca no servidor só corrige o que mudou. O popover
// desmonta ao fechar, então sem isso cada abertura começaria vazia.
let cachePaletas: PaletaDeCores[] | null = null;

const MENSAGEM_FALHA = "Não foi possível salvar agora. Tente de novo.";

interface PaletasDeCoresProps {
  modo: "fundo" | "texto";
  // Cor que está no seletor neste momento — é ela que "Guardar cor atual" e
  // "Nova paleta" gravam.
  hexAtual: string;
  alfaDoFundo: number;
  aoAplicar: (hex: string) => void;
}

function Amostra({
  hex,
  modo,
  alfaDoFundo,
  className,
}: {
  hex: string;
  modo: "fundo" | "texto";
  alfaDoFundo: number;
  className?: string;
}) {
  return (
    <span
      className={cn("block rounded-full border border-border-strong", className)}
      style={{
        backgroundColor: modo === "fundo" ? hexParaRgba(hex, alfaDoFundo) : hex,
        boxShadow: `inset 0 0 0 1px ${hex}55`,
      }}
    />
  );
}

export function PaletasDeCores({ modo, hexAtual, alfaDoFundo, aoAplicar }: PaletasDeCoresProps) {
  const [paletas, setPaletas] = useState<PaletaDeCores[] | null>(cachePaletas);
  const [erro, setErro] = useState<string | null>(null);

  const [criando, setCriando] = useState(false);
  const [nomeNova, setNomeNova] = useState("");
  const [salvandoNova, setSalvandoNova] = useState(false);

  const [editandoId, setEditandoId] = useState<string | null>(null);
  const [nomeEditado, setNomeEditado] = useState("");
  const [confirmandoExclusaoId, setConfirmandoExclusaoId] = useState<string | null>(null);

  const hexNormalizado = normalizarHex(hexAtual);

  useEffect(() => {
    if (paletas) cachePaletas = paletas;
  }, [paletas]);

  useEffect(() => {
    let cancelado = false;
    listarPaletasAction()
      .then((lista) => {
        if (!cancelado) setPaletas(lista);
      })
      .catch(() => {
        // Sem conexão agora: mantém o que já estava na tela (cache), sem alarde.
      });
    return () => {
      cancelado = true;
    };
  }, []);

  // Aplica a resposta do servidor a uma operação já refletida na tela de
  // forma otimista: em caso de recusa ou falha, volta ao estado anterior e
  // mostra o motivo em vez de deixar a tela mentindo sobre o que foi salvo.
  function conciliar(resultado: ResultadoPaleta<PaletaDeCores>, anterior: PaletaDeCores[] | null) {
    if (!resultado.ok) {
      setPaletas(anterior);
      setErro(resultado.erro);
      return;
    }
    const salva = resultado.dados;
    setPaletas((atual) => (atual ?? []).map((paleta) => (paleta.id === salva.id ? salva : paleta)));
  }

  async function executarOtimista(
    alterar: (lista: PaletaDeCores[]) => PaletaDeCores[],
    enviar: () => Promise<ResultadoPaleta<PaletaDeCores>>
  ) {
    const anterior = paletas;
    setErro(null);
    setPaletas((atual) => alterar(atual ?? []));
    try {
      conciliar(await enviar(), anterior);
    } catch {
      setPaletas(anterior);
      setErro(MENSAGEM_FALHA);
    }
  }

  async function criarPaleta() {
    const nome = nomeNova.trim();
    if (!nome) {
      setErro("Dê um nome para a paleta.");
      return;
    }
    setSalvandoNova(true);
    setErro(null);
    try {
      const resultado = await criarPaletaAction({ nome, hex: hexNormalizado });
      if (!resultado.ok) {
        setErro(resultado.erro);
        return;
      }
      setPaletas((atual) => [...(atual ?? []), resultado.dados]);
      setNomeNova("");
      setCriando(false);
    } catch {
      setErro(MENSAGEM_FALHA);
    } finally {
      setSalvandoNova(false);
    }
  }

  function guardarCorAtual(paleta: PaletaDeCores) {
    if (paleta.colors.includes(hexNormalizado)) return;
    void executarOtimista(
      (lista) => lista.map((p) => (p.id === paleta.id ? { ...p, colors: [...p.colors, hexNormalizado] } : p)),
      () => adicionarCorNaPaletaAction(paleta.id, { hex: hexNormalizado })
    );
  }

  function removerCor(paleta: PaletaDeCores, hex: string) {
    void executarOtimista(
      (lista) => lista.map((p) => (p.id === paleta.id ? { ...p, colors: p.colors.filter((cor) => cor !== hex) } : p)),
      () => removerCorDaPaletaAction(paleta.id, { hex })
    );
  }

  function iniciarEdicao(paleta: PaletaDeCores) {
    setEditandoId(paleta.id);
    setNomeEditado(paleta.name);
    setConfirmandoExclusaoId(null);
    setErro(null);
  }

  function concluirEdicao(paleta: PaletaDeCores) {
    const nome = nomeEditado.trim();
    setEditandoId(null);
    if (!nome || nome === paleta.name) return;
    void executarOtimista(
      (lista) => lista.map((p) => (p.id === paleta.id ? { ...p, name: nome } : p)),
      () => renomearPaletaAction(paleta.id, { nome })
    );
  }

  async function excluirPaleta(paleta: PaletaDeCores) {
    const anterior = paletas;
    setErro(null);
    setConfirmandoExclusaoId(null);
    setEditandoId(null);
    setPaletas((atual) => (atual ?? []).filter((p) => p.id !== paleta.id));
    try {
      const resultado = await excluirPaletaAction(paleta.id);
      if (!resultado.ok) {
        setPaletas(anterior);
        setErro(resultado.erro);
      }
    } catch {
      setPaletas(anterior);
      setErro(MENSAGEM_FALHA);
    }
  }

  return (
    <div className="space-y-2 border-t border-border pt-3">
      <div className="flex items-center justify-between">
        <p className="text-xs font-medium text-fg-muted">Minhas paletas</p>
        {!criando ? (
          <button
            type="button"
            onClick={() => {
              setCriando(true);
              setErro(null);
            }}
            className="flex items-center gap-1 rounded-md px-1.5 py-0.5 text-xs font-medium text-primary hover:bg-primary-soft-bg"
          >
            <Plus className="h-3 w-3" /> Nova paleta
          </button>
        ) : null}
      </div>

      {criando ? (
        <div className="space-y-1.5 rounded-lg border border-border bg-bg-subtle p-2">
          <div className="flex items-center gap-1.5">
            <Amostra hex={hexNormalizado} modo={modo} alfaDoFundo={alfaDoFundo} className="h-5 w-5 shrink-0" />
            <input
              autoFocus
              value={nomeNova}
              maxLength={40}
              disabled={salvandoNova}
              onChange={(evento) => setNomeNova(evento.target.value)}
              onKeyDown={(evento) => {
                if (evento.key === "Enter") {
                  evento.preventDefault();
                  void criarPaleta();
                }
                if (evento.key === "Escape") {
                  setCriando(false);
                }
              }}
              placeholder="Nome da paleta"
              aria-label="Nome da nova paleta"
              autoComplete="off"
              spellCheck={false}
              data-1p-ignore="true"
              data-lpignore="true"
              className="h-7 min-w-0 flex-1 rounded-md border border-border-strong bg-surface px-2 text-sm text-fg outline-none placeholder:text-fg-subtle focus:border-primary"
            />
          </div>
          <p className="text-[11px] text-fg-subtle">A paleta já nasce com a cor atual do seletor.</p>
          <div className="flex justify-end gap-1.5">
            <button
              type="button"
              onClick={() => setCriando(false)}
              disabled={salvandoNova}
              className="rounded-md px-2 py-1 text-xs text-fg-muted hover:bg-surface"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={() => void criarPaleta()}
              disabled={salvandoNova || !nomeNova.trim()}
              className="rounded-md bg-primary px-2.5 py-1 text-xs font-medium text-primary-fg disabled:opacity-60"
            >
              Criar paleta
            </button>
          </div>
        </div>
      ) : null}

      {erro ? (
        <p role="alert" className="text-xs text-danger">
          {erro}
        </p>
      ) : null}

      {paletas === null ? (
        <p className="text-xs text-fg-subtle">Carregando paletas...</p>
      ) : paletas.length === 0 && !criando ? (
        <p className="text-xs text-fg-subtle">
          Nenhuma paleta ainda. Crie uma para guardar suas cores e reaplicar com um clique.
        </p>
      ) : (
        <ul className="space-y-2">
          {paletas.map((paleta) => {
            const editando = editandoId === paleta.id;
            const jaTemCorAtual = paleta.colors.includes(hexNormalizado);
            const cheia = paleta.colors.length >= MAX_CORES_POR_PALETA;

            return (
              <li key={paleta.id} className="space-y-1.5 rounded-lg border border-border p-2">
                <div className="flex items-center gap-1.5">
                  {editando ? (
                    <input
                      autoFocus
                      value={nomeEditado}
                      maxLength={40}
                      onChange={(evento) => setNomeEditado(evento.target.value)}
                      onKeyDown={(evento) => {
                        if (evento.key === "Enter") {
                          evento.preventDefault();
                          concluirEdicao(paleta);
                        }
                        if (evento.key === "Escape") {
                          setEditandoId(null);
                        }
                      }}
                      aria-label={`Novo nome da paleta ${paleta.name}`}
                      autoComplete="off"
                      spellCheck={false}
                      data-1p-ignore="true"
                      data-lpignore="true"
                      className="h-7 min-w-0 flex-1 rounded-md border border-border-strong bg-surface px-2 text-sm text-fg outline-none focus:border-primary"
                    />
                  ) : (
                    <p className="min-w-0 flex-1 truncate text-sm font-medium text-fg" title={paleta.name}>
                      {paleta.name}
                    </p>
                  )}

                  {editando ? (
                    <button
                      type="button"
                      onClick={() => concluirEdicao(paleta)}
                      aria-label="Concluir edição da paleta"
                      title="Concluir"
                      className="rounded-md p-1 text-success hover:bg-success-soft-bg"
                    >
                      <Check className="h-4 w-4" />
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        onClick={() => guardarCorAtual(paleta)}
                        disabled={jaTemCorAtual || cheia}
                        aria-label={`Guardar a cor atual (${hexNormalizado}) na paleta ${paleta.name}`}
                        title={
                          jaTemCorAtual
                            ? "Esta cor já está na paleta"
                            : cheia
                              ? `A paleta já tem ${MAX_CORES_POR_PALETA} cores`
                              : `Guardar a cor atual (${hexNormalizado})`
                        }
                        className="flex items-center gap-1 rounded-md p-1 text-fg-muted hover:bg-bg-subtle hover:text-fg disabled:opacity-40"
                      >
                        <Amostra hex={hexNormalizado} modo={modo} alfaDoFundo={alfaDoFundo} className="h-3.5 w-3.5" />
                        <Plus className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => iniciarEdicao(paleta)}
                        aria-label={`Editar a paleta ${paleta.name}`}
                        title="Editar (renomear, remover cores, excluir)"
                        className="rounded-md p-1 text-fg-subtle hover:bg-bg-subtle hover:text-fg"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                    </>
                  )}
                </div>

                {paleta.colors.length === 0 ? (
                  <p className="text-[11px] text-fg-subtle">Vazia — use o botão + para guardar a cor atual.</p>
                ) : (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {paleta.colors.map((hex) => (
                      <span key={hex} className="relative">
                        <button
                          type="button"
                          onClick={() => aoAplicar(hex)}
                          aria-label={`Aplicar cor ${hex} da paleta ${paleta.name}`}
                          title={hex}
                          className="block transition-transform hover:scale-110"
                        >
                          <Amostra hex={hex} modo={modo} alfaDoFundo={alfaDoFundo} className="h-6 w-6" />
                        </button>
                        {editando ? (
                          <button
                            type="button"
                            onClick={() => removerCor(paleta, hex)}
                            aria-label={`Remover a cor ${hex} da paleta ${paleta.name}`}
                            title="Remover da paleta"
                            className="absolute -right-1 -top-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-danger text-white shadow"
                          >
                            <X className="h-2.5 w-2.5" />
                          </button>
                        ) : null}
                      </span>
                    ))}
                  </div>
                )}

                {editando ? (
                  <div className="flex items-center justify-end pt-0.5">
                    {confirmandoExclusaoId === paleta.id ? (
                      <div className="flex items-center gap-1.5 text-xs">
                        <span className="text-fg-muted">Excluir a paleta e suas cores?</span>
                        <button
                          type="button"
                          onClick={() => void excluirPaleta(paleta)}
                          className="rounded-md bg-danger px-2 py-1 font-medium text-white"
                        >
                          Excluir
                        </button>
                        <button
                          type="button"
                          onClick={() => setConfirmandoExclusaoId(null)}
                          className="rounded-md px-2 py-1 text-fg-muted hover:bg-bg-subtle"
                        >
                          Cancelar
                        </button>
                      </div>
                    ) : (
                      <button
                        type="button"
                        onClick={() => setConfirmandoExclusaoId(paleta.id)}
                        className="flex items-center gap-1 rounded-md px-2 py-1 text-xs text-danger hover:bg-danger-soft-bg"
                      >
                        <Trash2 className="h-3.5 w-3.5" /> Excluir paleta
                      </button>
                    )}
                  </div>
                ) : null}
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
