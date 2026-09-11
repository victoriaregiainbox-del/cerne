import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  // Override default ignores of eslint-config-next. Usa "**/.next/**" (não
  // só ".next/**") porque uma cópia isolada do repo pode existir dentro de
  // .claude/worktrees/* (trabalho paralelo de agentes) com seu próprio
  // ".next" — sem o "**/" na frente, esse ignore só bate na raiz e o cache
  // de build de uma dessas cópias inunda o lint com milhares de avisos.
  globalIgnores([
    // Default ignores of eslint-config-next:
    "**/.next/**",
    "**/out/**",
    "**/build/**",
    "next-env.d.ts",
    "**/.claude/**",
  ]),
]);

export default eslintConfig;
