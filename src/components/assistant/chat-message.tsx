"use client";

import type { ReactNode } from "react";
import ReactMarkdown, { type Components } from "react-markdown";
import remarkGfm from "remark-gfm";

import { CodeBlock } from "@/components/ui/code-block";
import { cn } from "@/lib/cn";
import type { MensagemChat } from "@/components/assistant/types";

// Extrai linguagem e código de um bloco ```fenced``` — o react-markdown v10
// não expõe mais a prop "inline" no componente `code`, então a forma
// confiável de diferenciar bloco de código de código em linha é sobrescrever
// `pre` (só blocos passam por `pre > code`; código em linha é só `code`).
function blocoDeCodigo(children: ReactNode) {
  const filho = Array.isArray(children) ? children[0] : children;
  const props = (filho as { props?: { className?: string; children?: ReactNode } } | null)?.props;
  const className = props?.className ?? "";
  const linguagem = /language-(\w+)/.exec(className)?.[1];
  const codigo = String(props?.children ?? "").replace(/\n$/, "");
  return { codigo, linguagem };
}

const COMPONENTES_MARKDOWN: Components = {
  p: ({ children }) => <p className="mb-2 leading-relaxed last:mb-0">{children}</p>,
  ul: ({ children }) => <ul className="mb-2 ml-5 list-disc space-y-1 last:mb-0">{children}</ul>,
  ol: ({ children }) => <ol className="mb-2 ml-5 list-decimal space-y-1 last:mb-0">{children}</ol>,
  li: ({ children }) => <li className="leading-relaxed">{children}</li>,
  h1: ({ children }) => (
    <h3 className="mb-2 mt-3 text-base font-semibold text-fg first:mt-0">{children}</h3>
  ),
  h2: ({ children }) => (
    <h3 className="mb-2 mt-3 text-base font-semibold text-fg first:mt-0">{children}</h3>
  ),
  h3: ({ children }) => (
    <h4 className="mb-1.5 mt-3 text-sm font-semibold text-fg first:mt-0">{children}</h4>
  ),
  strong: ({ children }) => <strong className="font-semibold text-fg">{children}</strong>,
  em: ({ children }) => <em className="text-fg-muted">{children}</em>,
  a: ({ children, href }) => (
    <a
      href={href}
      target="_blank"
      rel="noreferrer noopener"
      className="text-primary underline underline-offset-2 hover:text-primary-hover"
    >
      {children}
    </a>
  ),
  blockquote: ({ children }) => (
    <blockquote className="mb-2 border-l-2 border-border-strong pl-3 text-fg-muted last:mb-0">
      {children}
    </blockquote>
  ),
  hr: () => <hr className="my-3 border-border" />,
  table: ({ children }) => (
    <div className="mb-2 overflow-x-auto last:mb-0">
      <table className="w-full border-collapse text-sm">{children}</table>
    </div>
  ),
  th: ({ children }) => (
    <th className="border border-border px-2 py-1 text-left font-semibold text-fg">{children}</th>
  ),
  td: ({ children }) => <td className="border border-border px-2 py-1">{children}</td>,
  pre: ({ children }) => {
    const { codigo, linguagem } = blocoDeCodigo(children);
    return (
      <div className="mb-2 last:mb-0">
        <CodeBlock codigo={codigo} linguagem={linguagem} />
      </div>
    );
  },
  code: ({ className, children, ...props }) => (
    <code
      className={cn("rounded border border-border bg-surface px-1 py-0.5 font-mono text-[0.85em] text-fg", className)}
      {...props}
    >
      {children}
    </code>
  ),
};

function PontosDigitando() {
  return (
    <div className="flex items-center gap-1 py-1" aria-label="O assistente está digitando">
      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-fg-subtle [animation-delay:-0.3s]" />
      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-fg-subtle [animation-delay:-0.15s]" />
      <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-fg-subtle" />
    </div>
  );
}

export function ChatMessage({
  mensagem,
  carregando = false,
}: {
  mensagem: MensagemChat;
  carregando?: boolean;
}) {
  const ehUsuario = mensagem.role === "user";
  const semConteudoAinda = carregando && mensagem.texto.length === 0;

  return (
    <div className={cn("flex", ehUsuario ? "justify-end" : "justify-start")}>
      <div
        className={cn(
          "max-w-[85%] space-y-2 rounded-xl px-4 py-2.5 text-sm sm:max-w-[75%]",
          ehUsuario ? "bg-primary text-primary-fg" : "border border-border bg-bg-subtle text-fg"
        )}
      >
        {mensagem.imagem ? (
          // eslint-disable-next-line @next/next/no-img-element -- é uma imagem enviada pela própria pessoa (data URL local), não faz sentido pelo otimizador de imagem do Next.
          <img
            src={mensagem.imagem.previewUrl}
            alt={mensagem.imagem.nomeArquivo || "Imagem enviada"}
            className="max-h-64 rounded-lg border border-border-strong object-contain"
          />
        ) : null}

        {semConteudoAinda ? (
          <PontosDigitando />
        ) : ehUsuario ? (
          mensagem.texto ? <p className="whitespace-pre-wrap break-words">{mensagem.texto}</p> : null
        ) : (
          <div className="[&>*:last-child]:mb-0">
            <ReactMarkdown remarkPlugins={[remarkGfm]} components={COMPONENTES_MARKDOWN}>
              {mensagem.texto}
            </ReactMarkdown>
          </div>
        )}
      </div>
    </div>
  );
}
