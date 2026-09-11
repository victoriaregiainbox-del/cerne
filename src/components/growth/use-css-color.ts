"use client";

import { useEffect, useState } from "react";

import { useTheme } from "@/components/providers/theme-provider";

// Recharts exige cor literal (não lê variável CSS), mas o Cerne não tem uma
// tabela de hex por tema para os tokens semânticos (só a paleta de trilhas
// tem isso, em track-colors.ts, porque é a única que precisava até agora).
// Em vez de duplicar os valores de globals.css num segundo lugar que pode
// ficar dessincronizado, lemos o valor computado da variável CSS direto do
// <html> — funciona nos dois temas automaticamente e sempre bate com o que
// está realmente pintado na tela.
export function useCssColor(variavelCss: string): string {
  const { resolvido } = useTheme();
  const [cor, setCor] = useState("#000000");

  useEffect(() => {
    // Adiado para fora do corpo síncrono do efeito (mesmo padrão de
    // theme-provider.tsx): evita a cascata de re-renders que o lint de
    // efeitos aponta para um setState direto dentro do efeito. `resolvido`
    // muda só depois que o atributo data-theme já foi aplicado no DOM
    // (ThemeProvider aplica o atributo antes de atualizar o estado), então
    // reler aqui sempre pega o valor do tema atual.
    queueMicrotask(() => {
      const valor = getComputedStyle(document.documentElement).getPropertyValue(variavelCss).trim();
      if (valor) setCor(valor);
    });
  }, [variavelCss, resolvido]);

  return cor;
}
