import { forwardRef } from "react";
import type { ButtonHTMLAttributes } from "react";

import { cn } from "@/lib/cn";

export type Variante = "primaria" | "secundaria" | "fantasma" | "perigo";
export type Tamanho = "sm" | "md" | "lg";

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variante?: Variante;
  tamanho?: Tamanho;
}

const VARIANTES: Record<Variante, string> = {
  primaria: "bg-primary text-primary-fg hover:bg-primary-hover",
  secundaria:
    "bg-surface text-fg border border-border-strong hover:bg-bg-subtle",
  fantasma: "bg-transparent text-fg hover:bg-bg-subtle",
  perigo: "bg-danger text-danger-fg hover:opacity-90",
};

const TAMANHOS: Record<Tamanho, string> = {
  sm: "h-8 px-3 text-sm gap-1.5",
  md: "h-10 px-4 text-sm gap-2",
  lg: "h-12 px-6 text-base gap-2",
};

// Usado tanto pelo <Button> quanto por links que precisam ter a cara de
// botão (ex.: um <Link> do Next.js), já que <a> não pode ficar dentro de
// <button>.
export function buttonClasses(
  variante: Variante = "primaria",
  tamanho: Tamanho = "md",
  className?: string
) {
  return cn(
    "inline-flex items-center justify-center whitespace-nowrap rounded-lg font-medium transition-colors duration-[var(--animate-duration-fast)] disabled:opacity-60 disabled:cursor-not-allowed",
    VARIANTES[variante],
    TAMANHOS[tamanho],
    className
  );
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variante = "primaria", tamanho = "md", disabled, ...props }, ref) => {
    return (
      <button
        ref={ref}
        disabled={disabled}
        className={buttonClasses(variante, tamanho, className)}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";
