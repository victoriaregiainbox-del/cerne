"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";

import { CerneLogo } from "@/components/icons/cerne-logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Button, buttonClasses } from "@/components/ui/button";

export function SiteHeader() {
  const { status } = useSession();

  return (
    <header className="border-b border-border bg-surface">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between px-4 sm:px-6">
        <Link
          href={status === "authenticated" ? "/painel" : "/"}
          className="flex items-center gap-2 font-semibold text-fg"
        >
          <CerneLogo className="h-6 w-6 text-primary" />
          Cerne
        </Link>

        <div className="flex items-center gap-3">
          {status === "authenticated" ? (
            <>
              <Link href="/trilhas" className="text-sm font-medium text-fg-muted hover:text-fg">
                Trilhas
              </Link>
              <Link href="/revisao" className="text-sm font-medium text-fg-muted hover:text-fg">
                Revisão
              </Link>
            </>
          ) : null}

          <ThemeToggle />

          {status === "authenticated" ? (
            <Button
              variante="fantasma"
              tamanho="sm"
              onClick={() => signOut({ callbackUrl: "/entrar" })}
            >
              Sair
            </Button>
          ) : status === "unauthenticated" ? (
            <div className="flex items-center gap-2">
              <Link
                href="/entrar"
                className="text-sm font-medium text-fg-muted hover:text-fg"
              >
                Entrar
              </Link>
              <Link href="/cadastro" className={buttonClasses("primaria", "sm")}>
                Criar conta
              </Link>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
