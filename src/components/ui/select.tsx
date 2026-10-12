"use client";

import * as SelectPrimitive from "@radix-ui/react-select";
import { Check, ChevronDown, ChevronUp } from "lucide-react";
import type { ReactNode } from "react";

import { cn } from "@/lib/cn";

// Substituto temático do <select> nativo, em cima do Radix (mesma família de
// primitivos já usada por Dialog/Popover/Checkbox neste projeto) — o
// navegador nunca chega a desenhar nada aqui, então o menu aberto segue 100%
// a paleta do Cerne em vez do estilo do sistema operacional. Qualquer <select>
// novo no app deve usar este componente, não o elemento nativo.
export const Select = SelectPrimitive.Root;
export const SelectGroup = SelectPrimitive.Group;
export const SelectValue = SelectPrimitive.Value;

// O Radix reserva value="" para "nada selecionado" e recusa um SelectItem com
// esse valor — qualquer opção que antes era <option value=""> (ex.: "Todas as
// trilhas", "Nenhum módulo específico") usa este sentinela na UI e converte
// de volta para "" (ou undefined) no onValueChange antes de guardar no estado.
export const SELECT_VAZIO = "__vazio__";

export function SelectTrigger({
  className,
  children,
  id,
  "aria-label": ariaLabel,
}: {
  className?: string;
  children: ReactNode;
  id?: string;
  "aria-label"?: string;
}) {
  return (
    <SelectPrimitive.Trigger
      id={id}
      aria-label={ariaLabel}
      className={cn(
        // min-h (não h-10 fixo) + min-w-0 no texto: um valor selecionado longo
        // (ex.: a trilha de um tópico com vários níveis) precisa poder quebrar
        // linha e crescer a caixa em vez de vazar por cima/embaixo dela — com
        // altura fixa e o texto sem "flex-1 min-w-0", o conteúdo mais alto que
        // a caixa ficava centralizado por cima da borda (vazando pro label
        // acima e pro texto de ajuda abaixo). Bug real visto ao vivo.
        "flex min-h-10 w-full items-center justify-between gap-2 rounded-lg border border-border-strong bg-surface px-3 py-2 text-sm text-fg outline-none",
        "focus:border-primary focus:ring-2 focus:ring-primary-soft-bg",
        "disabled:cursor-not-allowed disabled:opacity-60",
        "data-[placeholder]:text-fg-subtle",
        className
      )}
    >
      <span className="min-w-0 flex-1 text-left leading-snug break-words">{children}</span>
      <SelectPrimitive.Icon asChild>
        <ChevronDown className="h-4 w-4 shrink-0 text-fg-subtle" />
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  );
}

export function SelectContent({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <SelectPrimitive.Portal>
      <SelectPrimitive.Content
        position="popper"
        sideOffset={6}
        collisionPadding={8}
        className={cn(
          "z-50 min-w-[var(--radix-select-trigger-width)] max-w-[calc(100vw-1rem)] overflow-hidden rounded-xl border border-border bg-surface shadow-md",
          className
        )}
      >
        <SelectPrimitive.ScrollUpButton className="flex items-center justify-center py-1 text-fg-subtle">
          <ChevronUp className="h-4 w-4" />
        </SelectPrimitive.ScrollUpButton>
        <SelectPrimitive.Viewport className="scrollbar-tema max-h-72 overflow-y-auto p-1">
          {children}
        </SelectPrimitive.Viewport>
        <SelectPrimitive.ScrollDownButton className="flex items-center justify-center py-1 text-fg-subtle">
          <ChevronDown className="h-4 w-4" />
        </SelectPrimitive.ScrollDownButton>
      </SelectPrimitive.Content>
    </SelectPrimitive.Portal>
  );
}

export function SelectItem({
  value,
  children,
  disabled,
  className,
}: {
  value: string;
  children: ReactNode;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <SelectPrimitive.Item
      value={value}
      disabled={disabled}
      className={cn(
        "relative flex cursor-pointer select-none items-center rounded-lg py-1.5 pl-8 pr-2 text-sm text-fg outline-none",
        "data-[highlighted]:bg-primary-soft-bg data-[highlighted]:text-primary-soft-fg",
        "data-[disabled]:pointer-events-none data-[disabled]:opacity-50",
        className
      )}
    >
      <span className="absolute left-2 flex h-4 w-4 items-center justify-center">
        <SelectPrimitive.ItemIndicator>
          <Check className="h-3.5 w-3.5 text-primary" strokeWidth={3} />
        </SelectPrimitive.ItemIndicator>
      </span>
      <SelectPrimitive.ItemText>{children}</SelectPrimitive.ItemText>
    </SelectPrimitive.Item>
  );
}

export function SelectLabel({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <SelectPrimitive.Label className={cn("px-2 py-1.5 text-xs font-medium text-fg-subtle", className)}>
      {children}
    </SelectPrimitive.Label>
  );
}

export function SelectSeparator({ className }: { className?: string }) {
  return <SelectPrimitive.Separator className={cn("my-1 h-px bg-border", className)} />;
}
