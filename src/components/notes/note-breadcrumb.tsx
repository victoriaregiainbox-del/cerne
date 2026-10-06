import Link from "next/link";
import { ChevronRight } from "lucide-react";

export interface MigalhaDeNavegacao {
  rotulo: string;
  href: string;
}

// Trilha de navegação no topo da anotação ("Python › Módulo 1 › 3.1. Loops"):
// cada nível é um link que leva direto de volta àquela parte do curso, sem
// precisar passar pelo menu "Trilhas" ou "Anotações" do cabeçalho.
export function NoteBreadcrumb({ migalhas }: { migalhas: MigalhaDeNavegacao[] }) {
  if (migalhas.length === 0) return null;

  return (
    <nav aria-label="Navegação da anotação">
      <ol className="flex flex-wrap items-center gap-1 text-sm">
        {migalhas.map((migalha, indice) => (
          <li key={`${migalha.href}-${indice}`} className="flex items-center gap-1">
            {indice > 0 ? <ChevronRight className="h-3.5 w-3.5 shrink-0 text-fg-subtle" aria-hidden="true" /> : null}
            <Link
              href={migalha.href}
              className="rounded font-medium text-primary hover:underline"
              aria-current={indice === migalhas.length - 1 ? "page" : undefined}
            >
              {migalha.rotulo}
            </Link>
          </li>
        ))}
      </ol>
    </nav>
  );
}
