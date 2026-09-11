import { defineConfig } from "vitest/config";
import path from "node:path";

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(import.meta.dirname, "./src"),
    },
  },
  test: {
    environment: "node",
    // Vitest's default excludes cover node_modules/.git, mas não uma cópia
    // isolada do repo dentro de .claude/worktrees/* (criada às vezes durante
    // o trabalho paralelo de agentes) — sem isso, testes idênticos rodam em
    // dobro se uma dessas cópias ficar para trás.
    exclude: ["**/node_modules/**", "**/.git/**", "**/.claude/**"],
  },
});
