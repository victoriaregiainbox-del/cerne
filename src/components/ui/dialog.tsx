"use client";

import * as DialogPrimitive from "@radix-ui/react-dialog";
import { X } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

export const Dialog = DialogPrimitive.Root;
export const DialogTrigger = DialogPrimitive.Trigger;

export function DialogContent({
  titulo,
  descricao,
  children,
  className,
  classNameConteudo,
}: {
  titulo: string;
  descricao?: string;
  children?: ReactNode;
  className?: string;
  // Padding da área de conteúdo (abaixo do título), independente do
  // cabeçalho — ver comentário abaixo sobre por que os dois precisam de
  // caixas de padding separadas.
  classNameConteudo?: string;
}) {
  return (
    <DialogPrimitive.Portal>
      <DialogPrimitive.Overlay className="fixed inset-0 z-50 bg-black/50" />
      <DialogPrimitive.Content
        className={cn(
          // Bug real corrigido: o padding costumava ficar todo numa única
          // caixa (p-6) compartilhada pelo título E pelo conteúdo — um
          // consumidor que queria conteúdo sem padding (a busca global, com
          // suas próprias seções internas) precisava zerar esse p-6 inteiro,
          // e isso também zerava o espaço ao redor do título/botão de
          // fechar, fazendo os dois vazarem até a borda arredondada do
          // diálogo. Corrigido dando ao cabeçalho seu próprio padding fixo
          // (abaixo), que nenhum `className` de fora consegue zerar sem
          // querer. `overflow-hidden` garante que qualquer seção de largura
          // total do conteúdo (como a barra de busca) respeite os cantos
          // arredondados.
          // No celular: margem de 1rem em cada lado (w-[calc(100%-2rem)]) e
          // altura máxima da tela visível (dvh acompanha o teclado/barra do
          // navegador); o miolo rola por dentro quando o conteúdo é maior.
          "fixed left-1/2 top-1/2 z-50 flex max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 flex-col overflow-hidden rounded-xl border border-border bg-surface shadow-md",
          className
        )}
      >
        <div className="flex shrink-0 items-start justify-between gap-4 p-4 pb-3 sm:p-6 sm:pb-4">
          <div className="min-w-0">
            <DialogPrimitive.Title className="text-lg font-semibold text-fg">
              {titulo}
            </DialogPrimitive.Title>
            {descricao ? (
              <DialogPrimitive.Description className="mt-1 text-sm text-fg-muted">
                {descricao}
              </DialogPrimitive.Description>
            ) : null}
          </div>
          <DialogPrimitive.Close className="shrink-0 rounded-md p-1 text-fg-muted hover:bg-bg-subtle hover:text-fg">
            <X className="h-4 w-4" />
            <span className="sr-only">Fechar</span>
          </DialogPrimitive.Close>
        </div>
        <div className={cn("min-h-0 flex-1 overflow-y-auto overscroll-contain px-4 pb-4 sm:px-6 sm:pb-6", classNameConteudo)}>
          {children}
        </div>
      </DialogPrimitive.Content>
    </DialogPrimitive.Portal>
  );
}
