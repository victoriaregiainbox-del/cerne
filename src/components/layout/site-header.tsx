"use client";

import Link from "next/link";
import { useSession, signOut } from "next-auth/react";
import { Settings } from "lucide-react";

import { CerneLogo } from "@/components/icons/cerne-logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Button, buttonClasses } from "@/components/ui/button";
import { GlobalSearchButton } from "@/components/search/global-search-button";
import { NotificationBell } from "@/components/notifications/notification-bell";
import { TranslatorPanelButton } from "@/components/translation/translator-panel-button";

export function SiteHeader() {
  const { status } = useSession();

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-surface print:hidden">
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
              <Link href="/anotacoes" className="text-sm font-medium text-fg-muted hover:text-fg">
                Anotações
              </Link>
              <Link href="/calendario" className="text-sm font-medium text-fg-muted hover:text-fg">
                Calendário
              </Link>
              <Link href="/metas" className="text-sm font-medium text-fg-muted hover:text-fg">
                Metas
              </Link>
              <Link href="/progresso" className="text-sm font-medium text-fg-muted hover:text-fg">
                Progresso
              </Link>
              <Link href="/assistente" className="text-sm font-medium text-fg-muted hover:text-fg">
                Assistente
              </Link>
            </>
          ) : null}

          <ThemeToggle />

          {status === "authenticated" ? (
            <>
              <GlobalSearchButton />
              <TranslatorPanelButton />
              <NotificationBell />
              <Link
                href="/configuracoes"
                className="rounded-md p-1.5 text-fg-muted hover:bg-bg-subtle hover:text-fg"
                aria-label="Configurações"
              >
                <Settings className="h-4 w-4" />
              </Link>
              <Button
                variante="fantasma"
                tamanho="sm"
                onClick={() => signOut({ callbackUrl: "/entrar" })}
              >
                Sair
              </Button>
            </>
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
