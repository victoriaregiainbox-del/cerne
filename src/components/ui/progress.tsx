"use client";

import * as ProgressPrimitive from "@radix-ui/react-progress";

import { cn } from "@/lib/cn";

interface ProgressProps {
  valor: number;
  className?: string;
  rotulo?: string;
}

export function Progress({ valor, className, rotulo }: ProgressProps) {
  const percentual = Math.min(100, Math.max(0, valor));

  return (
    <ProgressPrimitive.Root
      value={percentual}
      aria-label={rotulo ?? "Progresso"}
      className={cn(
        "relative h-2 w-full overflow-hidden rounded-full bg-bg-subtle",
        className
      )}
    >
      <ProgressPrimitive.Indicator
        className="h-full rounded-full bg-primary transition-transform duration-[var(--animate-duration-slow)] ease-out"
        style={{ transform: `translateX(-${100 - percentual}%)` }}
      />
    </ProgressPrimitive.Root>
  );
}
