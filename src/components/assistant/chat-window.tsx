"use client";

import { useEffect, useRef, useState, type ChangeEvent, type DragEvent, type KeyboardEvent } from "react";
import { Paperclip, Send, X, ImageOff } from "lucide-react";

import { cn } from "@/lib/cn";
import { ErrorText } from "@/components/ui/input";
import { ChatMessage } from "@/components/assistant/chat-message";
import type { ImagemDeMensagem, MensagemChat, TipoMimeImagemAssistente } from "@/components/assistant/types";
import {
  MAXIMO_MENSAGENS_POR_REQUISICAO,
  TAMANHO_MAXIMO_IMAGEM_BYTES,
  TAMANHO_MAXIMO_TEXTO,
  TIPOS_MIME_IMAGEM_ASSISTENTE,
} from "@/lib/validation/assistant";

const ACOES_RAPIDAS: { rotulo: string; prompt: string }[] = [
  {
    rotulo: "Sugerir tópicos",
    prompt: "Sugira uma lista de tópicos de estudo com base no que vou te enviar.",
  },
  {
    rotulo: "Resumir habilidades",
    prompt: "Resuma as habilidades que este conteúdo demonstra ou ensina.",
  },
  {
    rotulo: "Sugerir projetos práticos",
    prompt: "Proponha alguns projetos práticos para eu aplicar esse conteúdo.",
  },
  {
    rotulo: "Montar plano de estudos",
    prompt: "Monte um plano de estudos com progressão sensata a partir disto.",
  },
];

function formatarTamanho(bytes: number): string {
  const mb = bytes / (1024 * 1024);
  return `${mb.toFixed(mb < 10 ? 1 : 0)}MB`;
}

function ehTipoImagemSuportado(tipo: string): tipo is TipoMimeImagemAssistente {
  return (TIPOS_MIME_IMAGEM_ASSISTENTE as readonly string[]).includes(tipo);
}

export function ChatWindow() {
  const [mensagens, setMensagens] = useState<MensagemChat[]>([]);
  const [texto, setTexto] = useState("");
  const [imagemSelecionada, setImagemSelecionada] = useState<ImagemDeMensagem | null>(null);
  const [erroImagem, setErroImagem] = useState<string | null>(null);
  const [erroEnvio, setErroEnvio] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [aguardandoPrimeiroPedaco, setAguardandoPrimeiroPedaco] = useState(false);
  const [arrastandoArquivo, setArrastandoArquivo] = useState(false);
  const [idAssistenteAtual, setIdAssistenteAtual] = useState<string | null>(null);

  const listaRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const inputArquivoRef = useRef<HTMLInputElement>(null);
  const contadorArrastar = useRef(0);

  useEffect(() => {
    const lista = listaRef.current;
    if (!lista) return;
    lista.scrollTop = lista.scrollHeight;
  }, [mensagens]);

  function ajustarAlturaTextarea() {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = "auto";
    el.style.height = `${Math.min(el.scrollHeight, 160)}px`;
  }

  function processarArquivoDeImagem(arquivo: File) {
    setErroImagem(null);

    if (!ehTipoImagemSuportado(arquivo.type)) {
      setErroImagem("Formato não suportado. Envie uma imagem PNG, JPEG, WEBP ou GIF.");
      return;
    }
    if (arquivo.size > TAMANHO_MAXIMO_IMAGEM_BYTES) {
      setErroImagem(
        `Essa imagem tem ${formatarTamanho(arquivo.size)} — o limite é ${formatarTamanho(TAMANHO_MAXIMO_IMAGEM_BYTES)}. Envie uma versão menor.`
      );
      return;
    }

    const leitor = new FileReader();
    leitor.onload = () => {
      const resultado = leitor.result;
      if (typeof resultado !== "string") {
        setErroImagem("Não foi possível ler essa imagem. Tente outra.");
        return;
      }
      const base64 = resultado.slice(resultado.indexOf(",") + 1);
      setImagemSelecionada({
        base64,
        mediaType: arquivo.type as TipoMimeImagemAssistente,
        previewUrl: resultado,
        nomeArquivo: arquivo.name,
      });
    };
    leitor.onerror = () => setErroImagem("Não foi possível ler essa imagem. Tente outra.");
    leitor.readAsDataURL(arquivo);
  }

  function aoSelecionarArquivo(event: ChangeEvent<HTMLInputElement>) {
    const arquivo = event.target.files?.[0];
    if (arquivo) processarArquivoDeImagem(arquivo);
    event.target.value = "";
  }

  function aoArrastarSobre(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    if (!event.dataTransfer.types.includes("Files")) return;
    contadorArrastar.current += 1;
    setArrastandoArquivo(true);
  }

  function aoSairDoArrasto(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    contadorArrastar.current = Math.max(0, contadorArrastar.current - 1);
    if (contadorArrastar.current === 0) setArrastandoArquivo(false);
  }

  function aoSoltarArquivo(event: DragEvent<HTMLDivElement>) {
    event.preventDefault();
    contadorArrastar.current = 0;
    setArrastandoArquivo(false);
    const arquivo = event.dataTransfer.files?.[0];
    if (arquivo) processarArquivoDeImagem(arquivo);
  }

  function usarAcaoRapida(prompt: string) {
    setTexto(prompt);
    requestAnimationFrame(() => {
      textareaRef.current?.focus();
      ajustarAlturaTextarea();
    });
  }

  async function enviarMensagem() {
    const textoLimpo = texto.trim().slice(0, TAMANHO_MAXIMO_TEXTO);
    if (!textoLimpo && !imagemSelecionada) return;
    if (enviando) return;

    setErroEnvio(null);

    const mensagemUsuario: MensagemChat = {
      id: crypto.randomUUID(),
      role: "user",
      texto: textoLimpo,
      imagem: imagemSelecionada ?? undefined,
    };
    const idAssistente = crypto.randomUUID();
    const historico = [...mensagens, mensagemUsuario];

    setMensagens([...historico, { id: idAssistente, role: "assistant", texto: "" }]);
    setIdAssistenteAtual(idAssistente);
    setTexto("");
    setImagemSelecionada(null);
    setEnviando(true);
    setAguardandoPrimeiroPedaco(true);
    requestAnimationFrame(ajustarAlturaTextarea);

    try {
      // A rota é sem estado — o histórico inteiro é reenviado a cada
      // chamada (ver DECISOES.md / comentário de src/lib/validation/assistant.ts).
      // Manda só as últimas N mensagens para nunca estourar o limite que a
      // própria rota valida (enviarMensagemSchema.mensagens.max(...)).
      const resposta = await fetch("/api/assistente", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          mensagens: historico.slice(-MAXIMO_MENSAGENS_POR_REQUISICAO).map((mensagem) => ({
            role: mensagem.role,
            texto: mensagem.texto,
            imagem: mensagem.imagem
              ? { base64: mensagem.imagem.base64, mediaType: mensagem.imagem.mediaType }
              : undefined,
          })),
        }),
      });

      if (!resposta.ok || !resposta.body) {
        const corpoErro = await resposta.text().catch(() => "");
        setMensagens((atual) => atual.filter((m) => m.id !== idAssistente));
        setErroEnvio(
          corpoErro.trim() || "Não foi possível falar com o assistente agora. Tente de novo em instantes."
        );
        return;
      }

      const leitor = resposta.body.getReader();
      const decodificador = new TextDecoder();

      while (true) {
        const { done, value } = await leitor.read();
        if (done) break;
        const pedaco = decodificador.decode(value, { stream: true });
        if (!pedaco) continue;
        setAguardandoPrimeiroPedaco(false);
        setMensagens((atual) =>
          atual.map((m) => (m.id === idAssistente ? { ...m, texto: m.texto + pedaco } : m))
        );
      }
    } catch {
      setMensagens((atual) => atual.filter((m) => m.id !== idAssistente));
      setErroEnvio("Não foi possível falar com o assistente agora. Verifique sua conexão e tente de novo.");
    } finally {
      setEnviando(false);
      setAguardandoPrimeiroPedaco(false);
      setIdAssistenteAtual(null);
      // Devolve o foco pro campo de texto assim que o campo volta a ficar
      // habilitado, pra dar pra continuar a conversa sem precisar clicar de novo.
      requestAnimationFrame(() => textareaRef.current?.focus());
    }
  }

  function aoPressionarTecla(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void enviarMensagem();
    }
  }

  const podeEnviar = (texto.trim().length > 0 || imagemSelecionada !== null) && !enviando;

  return (
    <div
      className={cn(
        "relative flex min-h-[32rem] flex-1 flex-col overflow-hidden rounded-xl border border-border bg-surface",
        arrastandoArquivo && "ring-2 ring-primary"
      )}
      onDragOver={aoArrastarSobre}
      onDragLeave={aoSairDoArrasto}
      onDrop={aoSoltarArquivo}
    >
      {arrastandoArquivo ? (
        <div className="pointer-events-none absolute inset-0 z-10 flex items-center justify-center bg-primary-soft-bg/90">
          <p className="text-sm font-medium text-primary-soft-fg">Solte a imagem para anexar</p>
        </div>
      ) : null}

      <div ref={listaRef} className="flex-1 space-y-4 overflow-y-auto p-4">
        {mensagens.length === 0 ? (
          <div className="flex h-full flex-col items-center justify-center gap-1 py-10 text-center">
            <p className="text-sm font-medium text-fg">Comece uma conversa com o assistente</p>
            <p className="max-w-xs text-sm text-fg-muted">
              Envie um texto ou uma imagem — print de curso, ementa, certificado ou anotação — e peça
              sugestões, um resumo ou um plano de estudos.
            </p>
          </div>
        ) : (
          mensagens.map((mensagem) => (
            <ChatMessage
              key={mensagem.id}
              mensagem={mensagem}
              carregando={aguardandoPrimeiroPedaco && mensagem.id === idAssistenteAtual}
            />
          ))
        )}
      </div>

      {erroEnvio ? (
        <div
          role="alert"
          className="mx-3 mb-2 flex items-start justify-between gap-3 rounded-lg border border-danger/30 bg-danger-soft-bg px-3 py-2 text-sm text-danger-soft-fg"
        >
          <span>{erroEnvio}</span>
          <button
            type="button"
            onClick={() => setErroEnvio(null)}
            className="shrink-0 rounded-md p-0.5 opacity-70 hover:opacity-100"
            aria-label="Fechar aviso"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      ) : null}

      <div className="space-y-2 border-t border-border p-3">
        <div className="flex flex-wrap gap-1.5">
          {ACOES_RAPIDAS.map((acao) => (
            <button
              key={acao.rotulo}
              type="button"
              onClick={() => usarAcaoRapida(acao.prompt)}
              className="rounded-full border border-border-strong bg-bg-subtle px-3 py-1 text-xs font-medium text-fg-muted hover:border-primary hover:text-fg"
            >
              {acao.rotulo}
            </button>
          ))}
        </div>

        {imagemSelecionada ? (
          <div className="flex items-center gap-2 rounded-lg border border-border bg-bg-subtle p-2">
            {/* eslint-disable-next-line @next/next/no-img-element -- miniatura de um arquivo local (data URL), não uma imagem remota otimizável. */}
            <img
              src={imagemSelecionada.previewUrl}
              alt={imagemSelecionada.nomeArquivo}
              className="h-12 w-12 rounded-md border border-border-strong object-cover"
            />
            <span className="min-w-0 flex-1 truncate text-xs text-fg-muted">
              {imagemSelecionada.nomeArquivo}
            </span>
            <button
              type="button"
              onClick={() => setImagemSelecionada(null)}
              className="shrink-0 rounded-md p-1 text-fg-muted hover:bg-surface hover:text-fg"
              aria-label="Remover imagem"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ) : null}

        {erroImagem ? (
          <div className="flex items-center gap-1.5 text-xs text-danger">
            <ImageOff className="h-3.5 w-3.5 shrink-0" />
            <ErrorText className="text-xs">{erroImagem}</ErrorText>
          </div>
        ) : null}

        <div className="flex items-end gap-2">
          <input
            ref={inputArquivoRef}
            type="file"
            accept={TIPOS_MIME_IMAGEM_ASSISTENTE.join(",")}
            onChange={aoSelecionarArquivo}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => inputArquivoRef.current?.click()}
            disabled={enviando}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border-strong bg-surface text-fg-muted hover:bg-bg-subtle hover:text-fg disabled:cursor-not-allowed disabled:opacity-60"
            aria-label="Anexar imagem"
          >
            <Paperclip className="h-4 w-4" />
          </button>

          <textarea
            ref={textareaRef}
            value={texto}
            onChange={(event) => {
              setTexto(event.target.value);
              ajustarAlturaTextarea();
            }}
            onKeyDown={aoPressionarTecla}
            disabled={enviando}
            maxLength={TAMANHO_MAXIMO_TEXTO}
            rows={1}
            placeholder="Pergunte algo, ou descreva o que você quer estudar..."
            className="max-h-40 flex-1 resize-none rounded-lg border border-border-strong bg-surface px-3 py-2 text-sm text-fg outline-none placeholder:text-fg-subtle focus:border-primary focus:ring-2 focus:ring-primary-soft-bg disabled:cursor-not-allowed disabled:opacity-60"
          />

          <button
            type="button"
            onClick={() => void enviarMensagem()}
            disabled={!podeEnviar}
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-primary text-primary-fg hover:bg-primary-hover disabled:cursor-not-allowed disabled:opacity-60"
            aria-label="Enviar mensagem"
          >
            <Send className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
