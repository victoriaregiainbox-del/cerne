"use client";

import { Prism as SyntaxHighlighter } from "react-syntax-highlighter";
import { oneDark, oneLight } from "react-syntax-highlighter/dist/esm/styles/prism";

import { useTheme } from "@/components/providers/theme-provider";

export function CodeBlock({ codigo, linguagem }: { codigo: string; linguagem?: string }) {
  const { resolvido } = useTheme();

  return (
    <SyntaxHighlighter
      language={linguagem || "text"}
      style={resolvido === "escuro" ? oneDark : oneLight}
      customStyle={{
        margin: 0,
        borderRadius: "var(--radius-md)",
        fontSize: "0.8125rem",
        border: "1px solid var(--color-border)",
      }}
    >
      {codigo}
    </SyntaxHighlighter>
  );
}
