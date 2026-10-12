"use client";

import { useEffect, useRef, type ReactNode } from "react";

import { cn } from "@/lib/cn";

// Faixa com rolagem lateral que já abre na ponta direita — para conteúdos
// cronológicos (como o mapa de calor), onde o mais recente fica à direita e é
// o que a pessoa quer ver primeiro no celular. Quando o conteúdo cabe inteiro
// (desktop) não há o que rolar e nada muda.
export function RolagemLateral({ children, className }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const elemento = ref.current;
    if (elemento) elemento.scrollLeft = elemento.scrollWidth;
  }, []);

  return (
    <div ref={ref} className={cn("overflow-x-auto", className)}>
      {children}
    </div>
  );
}
