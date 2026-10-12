"use client";

import * as PopoverPrimitive from "@radix-ui/react-popover";
import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

export const Popover = PopoverPrimitive.Root;
export const PopoverTrigger = PopoverPrimitive.Trigger;

export function PopoverContent({
  children,
  className,
  align = "end",
}: {
  children: ReactNode;
  className?: string;
  align?: "start" | "center" | "end";
}) {
  return (
    <PopoverPrimitive.Portal>
      <PopoverPrimitive.Content
        align={align}
        sideOffset={8}
        collisionPadding={8}
        // O Radix move o foco pra dentro do popover assim que ele abre — bug
        // real encontrado: um popover aberto de dentro do menu flutuante do
        // editor (ex.: o de cor) fazia o ProseMirror perder o foco no
        // instante em que abria, e o Tiptap esconde o menu flutuante sempre
        // que o editor perde o foco. O menu inteiro sumia (ficava com
        // tamanho zero) e o popover, ainda ancorado nele, "pulava" pro canto
        // da tela. Impedir esse foco automático mantém o editor focado (e o
        // menu visível) até a pessoa realmente clicar em algo de dentro do
        // popover — aí sim o foco muda, de propósito.
        onOpenAutoFocus={(evento) => evento.preventDefault()}
        className={cn(
          "z-50 rounded-xl border border-border bg-surface shadow-md outline-none",
          className
        )}
      >
        {children}
      </PopoverPrimitive.Content>
    </PopoverPrimitive.Portal>
  );
}
