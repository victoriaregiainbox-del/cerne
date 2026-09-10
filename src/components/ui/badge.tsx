import type { HTMLAttributes } from "react";

import { cn } from "@/lib/cn";

type Tom = "neutro" | "primario" | "sucesso" | "aviso" | "perigo" | "info";

const TONS: Record<Tom, string> = {
  neutro: "bg-bg-subtle text-fg-muted",
  primario: "bg-primary-soft-bg text-primary-soft-fg",
  sucesso: "bg-success-soft-bg text-success-soft-fg",
  aviso: "bg-warning-soft-bg text-warning-soft-fg",
  perigo: "bg-danger-soft-bg text-danger-soft-fg",
  info: "bg-info-soft-bg text-info-soft-fg",
};

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tom?: Tom;
}

export function Badge({ className, tom = "neutro", ...props }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-xs font-medium",
        TONS[tom],
        className
      )}
      {...props}
    />
  );
}
