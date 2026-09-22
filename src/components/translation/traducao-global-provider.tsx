"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { useSession } from "next-auth/react";
import { Languages } from "lucide-react";

import { BalaoTraducao } from "@/components/translation/balao-traducao";
import { salvarPalavraVocabularioAction } from "@/lib/vocabulary/actions";
import { buscarTraducaoPalavra, buscarTraducaoTexto, falarEmIngles } from "@/lib/translation/client";
import { prepararDeteccaoDeIdioma, trechoParecerIngles } from "@/lib/translation/deteccao-idioma";
import { calcularPosicaoFlutuante } from "@/lib/translation/posicionamento";
import type { Idioma, ResultadoTraducaoPalavra, ResultadoTraducaoTexto } from "@/lib/translation/types";

const ATRASO_HOVER_MS = 300;
const ATRASO_FECHAMENTO_MS = 200;
const LARGURA_BALAO = 288; // w-72

type EstadoBalao =
  | {
      tipo: "palavra";
      textoOriginal: string;
      elementoOrigem: HTMLElement | null;
      rect: DOMRect;
      carregando: boolean;
      erro: string | null;
      resultado: ResultadoTraducaoPalavra | null;
      salvo: boolean;
      frase: string;
    }
  | {
      tipo: "texto";
      textoOriginal: string;
      elementoOrigem: HTMLElement | null;
      rect: DOMRect;
      carregando: boolean;
      erro: string | null;
      resultado: ResultadoTraducaoTexto | null;
    };

function elementoTraduzivel(alvo: EventTarget | null): HTMLElement | null {
  if (!(alvo instanceof Element)) return null;
  return alvo.closest<HTMLElement>("[data-cerne-traduzir]");
}

function dentroDoEditorDeNotas(elemento: Element | null): boolean {
  return !!elemento?.closest(".tiptap-conteudo");
}

// Mostra o balão de tradução ao passar o mouse (ou tocar, no celular) sobre
// uma palavra em inglês marcada em qualquer lugar do portal, e uma pílula
// "Traduzir" quando um trecho em inglês é selecionado fora do editor de
// anotações (dentro dele, o próprio menu flutuante do editor já tem essa
// ação — ver rich-text-editor.tsx). Montado uma única vez em layout.tsx.
export function TraducaoGlobalProvider() {
  const { status } = useSession();
  const [balao, setBalao] = useState<EstadoBalao | null>(null);
  const [pilulaSelecao, setPilulaSelecao] = useState<{ rect: DOMRect; texto: string } | null>(null);

  const timeoutAberturaRef = useRef<number | null>(null);
  const timeoutFechamentoRef = useRef<number | null>(null);
  const elementoAtualRef = useRef<HTMLElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const dentroDoBalaoRef = useRef(false);

  useEffect(() => {
    prepararDeteccaoDeIdioma();
  }, []);

  const cancelarFechamento = useCallback(() => {
    if (timeoutFechamentoRef.current) {
      window.clearTimeout(timeoutFechamentoRef.current);
      timeoutFechamentoRef.current = null;
    }
  }, []);

  const fecharBalao = useCallback(() => {
    abortRef.current?.abort();
    elementoAtualRef.current = null;
    setBalao(null);
  }, []);

  const agendarFechamento = useCallback(() => {
    cancelarFechamento();
    timeoutFechamentoRef.current = window.setTimeout(() => {
      if (!dentroDoBalaoRef.current) fecharBalao();
    }, ATRASO_FECHAMENTO_MS);
  }, [cancelarFechamento, fecharBalao]);

  const abrirBalaoPalavra = useCallback((elemento: HTMLElement) => {
    cancelarFechamento();
    const texto = elemento.dataset.cerneTraduzir;
    if (!texto) return;
    const idiomaOrigem = (elemento.dataset.cerneOrigem as Idioma | undefined) ?? "en";
    const idiomaDestino: Idioma = idiomaOrigem === "en" ? "pt" : "en";
    const frase =
      elemento.closest("p, h1, h2, h3, h4, li, blockquote, td, th")?.textContent?.trim().slice(0, 300) ?? "";

    abortRef.current?.abort();
    const controlador = new AbortController();
    abortRef.current = controlador;

    const rect = elemento.getBoundingClientRect();
    setBalao({
      tipo: "palavra",
      textoOriginal: texto,
      elementoOrigem: elemento,
      rect,
      carregando: true,
      erro: null,
      resultado: null,
      salvo: false,
      frase,
    });

    buscarTraducaoPalavra(texto, idiomaOrigem, idiomaDestino, controlador.signal)
      .then((resultado) => {
        if (controlador.signal.aborted) return;
        setBalao((atual) =>
          atual && atual.tipo === "palavra" && atual.textoOriginal === texto
            ? { ...atual, carregando: false, resultado }
            : atual
        );
      })
      .catch((erro: Error) => {
        if (controlador.signal.aborted) return;
        setBalao((atual) =>
          atual && atual.tipo === "palavra" && atual.textoOriginal === texto
            ? { ...atual, carregando: false, erro: erro.message }
            : atual
        );
      });
  }, [cancelarFechamento]);

  const abrirBalaoTexto = useCallback((texto: string, rect: DOMRect) => {
    cancelarFechamento();
    abortRef.current?.abort();
    const controlador = new AbortController();
    abortRef.current = controlador;

    setBalao({
      tipo: "texto",
      textoOriginal: texto,
      elementoOrigem: null,
      rect,
      carregando: true,
      erro: null,
      resultado: null,
    });
    setPilulaSelecao(null);

    const chamada = texto.trim().includes(" ")
      ? buscarTraducaoTexto(texto, "en", "pt", controlador.signal)
      : buscarTraducaoPalavra(texto, "en", "pt", controlador.signal).then(
          (r): ResultadoTraducaoTexto => ({ traducao: r.traducaoPrincipal, idiomaDetectado: r.idiomaDetectado })
        );

    chamada
      .then((resultado) => {
        if (controlador.signal.aborted) return;
        setBalao((atual) =>
          atual && atual.tipo === "texto" && atual.textoOriginal === texto
            ? { ...atual, carregando: false, resultado }
            : atual
        );
      })
      .catch((erro: Error) => {
        if (controlador.signal.aborted) return;
        setBalao((atual) =>
          atual && atual.tipo === "texto" && atual.textoOriginal === texto
            ? { ...atual, carregando: false, erro: erro.message }
            : atual
        );
      });
  }, [cancelarFechamento]);

  // Delegação de eventos para palavras traduzíveis (hover com atraso, toque
  // imediato no celular/tablet, foco pelo teclado quando o elemento tem
  // tabindex — ver traducao-ao-passar-mouse.ts).
  useEffect(() => {
    if (status !== "authenticated") return;

    function aoPassarMouse(evento: MouseEvent) {
      const elemento = elementoTraduzivel(evento.target);
      if (!elemento || elementoAtualRef.current === elemento) return;
      elementoAtualRef.current = elemento;
      if (timeoutAberturaRef.current) window.clearTimeout(timeoutAberturaRef.current);
      timeoutAberturaRef.current = window.setTimeout(() => abrirBalaoPalavra(elemento), ATRASO_HOVER_MS);
    }

    function aoSairMouse(evento: MouseEvent) {
      const elemento = elementoTraduzivel(evento.target);
      if (!elemento) return;
      const indoPara = evento.relatedTarget;
      if (indoPara instanceof Node && elemento.contains(indoPara)) return;
      if (timeoutAberturaRef.current) {
        window.clearTimeout(timeoutAberturaRef.current);
        timeoutAberturaRef.current = null;
      }
      elementoAtualRef.current = null;
      agendarFechamento();
    }

    function aoTocar(evento: PointerEvent) {
      if (evento.pointerType !== "touch") return;
      const elemento = elementoTraduzivel(evento.target);
      if (!elemento) return;
      evento.preventDefault();
      abrirBalaoPalavra(elemento);
    }

    function aoFocar(evento: FocusEvent) {
      const elemento = elementoTraduzivel(evento.target);
      if (elemento) abrirBalaoPalavra(elemento);
    }

    function aoDesfocar(evento: FocusEvent) {
      const elemento = elementoTraduzivel(evento.target);
      if (elemento) agendarFechamento();
    }

    function aoTeclarEscape(evento: KeyboardEvent) {
      if (evento.key === "Escape") fecharBalao();
    }

    document.addEventListener("mouseover", aoPassarMouse);
    document.addEventListener("mouseout", aoSairMouse);
    document.addEventListener("pointerup", aoTocar);
    document.addEventListener("focusin", aoFocar);
    document.addEventListener("focusout", aoDesfocar);
    document.addEventListener("keydown", aoTeclarEscape);
    return () => {
      document.removeEventListener("mouseover", aoPassarMouse);
      document.removeEventListener("mouseout", aoSairMouse);
      document.removeEventListener("pointerup", aoTocar);
      document.removeEventListener("focusin", aoFocar);
      document.removeEventListener("focusout", aoDesfocar);
      document.removeEventListener("keydown", aoTeclarEscape);
    };
  }, [status, abrirBalaoPalavra, agendarFechamento, fecharBalao]);

  // Seleção de um trecho em inglês fora do editor de anotações: mostra uma
  // pequena pílula "Traduzir" perto da seleção (dentro do editor, a mesma
  // ação já mora no menu flutuante de formatação).
  useEffect(() => {
    if (status !== "authenticated") return;

    function aoMudarSelecao() {
      const selecao = window.getSelection();
      const texto = selecao?.toString().trim() ?? "";
      if (!selecao || selecao.isCollapsed || texto.length < 2 || texto.length > 400) {
        setPilulaSelecao(null);
        return;
      }
      const ancora = selecao.anchorNode?.parentElement ?? null;
      if (dentroDoEditorDeNotas(ancora)) {
        setPilulaSelecao(null);
        return;
      }
      trechoParecerIngles(texto).then((pareceIngles) => {
        if (!pareceIngles) {
          setPilulaSelecao(null);
          return;
        }
        const selecaoAtual = window.getSelection();
        if (selecaoAtual?.toString().trim() !== texto) return;
        const rect = selecaoAtual.getRangeAt(0).getBoundingClientRect();
        setPilulaSelecao({ rect, texto });
      });
    }

    document.addEventListener("selectionchange", aoMudarSelecao);
    return () => document.removeEventListener("selectionchange", aoMudarSelecao);
  }, [status]);

  // Pedido de tradução vindo do menu flutuante do editor de anotações (botão
  // "Traduzir seleção" — ver rich-text-editor.tsx), que não tem acesso direto
  // a este provedor por estar em outro ponto da árvore de componentes.
  useEffect(() => {
    if (status !== "authenticated") return;
    function aoPedirTraducaoDeSelecao(evento: Event) {
      const detalhe = (evento as CustomEvent<{ texto: string; rect: DOMRect }>).detail;
      if (detalhe?.texto) abrirBalaoTexto(detalhe.texto, detalhe.rect);
    }
    window.addEventListener("cerne:traduzir-selecao", aoPedirTraducaoDeSelecao);
    return () => window.removeEventListener("cerne:traduzir-selecao", aoPedirTraducaoDeSelecao);
  }, [status, abrirBalaoTexto]);

  if (status !== "authenticated") return null;

  function aoPronunciar() {
    if (!balao) return;
    falarEmIngles(balao.textoOriginal);
  }

  async function aoSalvarPalavra() {
    if (!balao || balao.tipo !== "palavra" || !balao.resultado) return;
    setBalao((atual) => (atual && atual.tipo === "palavra" ? { ...atual, salvo: true } : atual));
    try {
      await salvarPalavraVocabularioAction({
        word: balao.textoOriginal,
        translation: balao.resultado.traducaoPrincipal,
        sentence: balao.frase || undefined,
      });
    } catch {
      setBalao((atual) => (atual && atual.tipo === "palavra" ? { ...atual, salvo: false } : atual));
    }
  }

  const conteudo: ReactNode[] = [];

  if (balao) {
    const { top, left } = calcularPosicaoFlutuante(balao.rect, LARGURA_BALAO, balao.carregando ? 56 : 140);
    const props =
      balao.tipo === "palavra"
        ? {
            tipo: "palavra" as const,
            textoOriginal: balao.textoOriginal,
            carregando: balao.carregando,
            erro: balao.erro,
            resultado: balao.resultado,
            salvo: balao.salvo,
            onPronunciar: aoPronunciar,
            onSalvar: aoSalvarPalavra,
            onFechar: fecharBalao,
          }
        : {
            tipo: "texto" as const,
            textoOriginal: balao.textoOriginal,
            carregando: balao.carregando,
            erro: balao.erro,
            resultado: balao.resultado,
            onPronunciar: aoPronunciar,
            onFechar: fecharBalao,
          };

    conteudo.push(
      <BalaoTraducao
        key="balao"
        {...props}
        style={{ top, left }}
        onMouseEnter={() => {
          dentroDoBalaoRef.current = true;
          cancelarFechamento();
        }}
        onMouseLeave={() => {
          dentroDoBalaoRef.current = false;
          agendarFechamento();
        }}
      />
    );
  } else if (pilulaSelecao) {
    const { top, left } = calcularPosicaoFlutuante(pilulaSelecao.rect, 96, 36);
    conteudo.push(
      <button
        key="pilula"
        type="button"
        style={{ top, left }}
        className="fixed z-[70] flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5 text-xs font-medium text-fg shadow-lg hover:bg-bg-subtle"
        onMouseDown={(evento) => evento.preventDefault()}
        onClick={() => abrirBalaoTexto(pilulaSelecao.texto, pilulaSelecao.rect)}
      >
        <Languages className="h-3.5 w-3.5 text-primary" /> Traduzir
      </button>
    );
  }

  if (conteudo.length === 0) return null;
  if (typeof document === "undefined") return null;
  return createPortal(<>{conteudo}</>, document.body);
}
