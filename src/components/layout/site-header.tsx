"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useSession, signOut } from "next-auth/react";
import { LogOut, Menu, Settings, X } from "lucide-react";

import { CerneLogo } from "@/components/icons/cerne-logo";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { Button, buttonClasses } from "@/components/ui/button";
import { GlobalSearchButton } from "@/components/search/global-search-button";
import { NotificationBell } from "@/components/notifications/notification-bell";
import { TranslatorPanelButton } from "@/components/translation/translator-panel-button";
import { cn } from "@/lib/cn";

const LINKS_DO_MENU = [
  { href: "/trilhas", rotulo: "Trilhas" },
  { href: "/revisao", rotulo: "Revisão" },
  { href: "/anotacoes", rotulo: "Anotações" },
  { href: "/calendario", rotulo: "Calendário" },
  { href: "/metas", rotulo: "Metas" },
  { href: "/progresso", rotulo: "Progresso" },
  { href: "/assistente", rotulo: "Assistente" },
];

function estaNaRota(caminho: string | null, href: string) {
  return caminho === href || Boolean(caminho?.startsWith(`${href}/`));
}

// O cabeçalho tem dois jeitos de se mostrar: a partir de `lg` (1024px) todos
// os links ficam numa linha só; abaixo disso eles não cabem (a linha completa
// tem ~830px) e vão para um menu "hambúrguer" que abre logo abaixo do
// cabeçalho. Os ícones de uso constante (busca, tradutor, notificações)
// continuam sempre à vista, com área de toque de 40px no celular.
export function SiteHeader() {
  const { status } = useSession();
  const caminho = usePathname();
  const [menuAbertoEm, setMenuAbertoEm] = useState<string | null>(null);

  // O menu "pertence" à página em que foi aberto: ao navegar, o caminho muda
  // e ele fecha sozinho, sem precisar de efeito para resetar o estado.
  const menuAberto = menuEstaAberto(menuAbertoEm, caminho);

  useEffect(() => {
    if (!menuAberto) return;
    const overflowAnterior = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    function aoTeclar(evento: KeyboardEvent) {
      if (evento.key === "Escape") setMenuAbertoEm(null);
    }
    function aoRedimensionar() {
      if (window.matchMedia("(min-width: 1024px)").matches) setMenuAbertoEm(null);
    }
    window.addEventListener("keydown", aoTeclar);
    window.addEventListener("resize", aoRedimensionar);
    return () => {
      document.body.style.overflow = overflowAnterior;
      window.removeEventListener("keydown", aoTeclar);
      window.removeEventListener("resize", aoRedimensionar);
    };
  }, [menuAberto]);

  const autenticado = status === "authenticated";
  const visitante = status === "unauthenticated";

  return (
    <header className="sticky top-0 z-30 border-b border-border bg-surface print:hidden">
      <div className="mx-auto flex h-16 max-w-5xl items-center justify-between gap-2 px-4 sm:px-6">
        <Link
          href={autenticado ? "/painel" : "/"}
          className="flex shrink-0 items-center gap-2 font-semibold text-fg"
        >
          <CerneLogo className="h-6 w-6 text-primary" />
          Cerne
        </Link>

        <div className="flex items-center gap-1 lg:gap-3">
          {autenticado ? (
            <nav aria-label="Principal" className="hidden items-center gap-3 lg:flex">
              {LINKS_DO_MENU.map(({ href, rotulo }) => (
                <Link
                  key={href}
                  href={href}
                  className="text-sm font-medium text-fg-muted hover:text-fg"
                >
                  {rotulo}
                </Link>
              ))}
            </nav>
          ) : null}

          <div className="hidden lg:block">
            <ThemeToggle />
          </div>

          {autenticado ? (
            <>
              <GlobalSearchButton />
              <TranslatorPanelButton />
              <NotificationBell />
              <Link
                href="/configuracoes"
                className="hidden rounded-md p-1.5 text-fg-muted hover:bg-bg-subtle hover:text-fg lg:block"
                aria-label="Configurações"
              >
                <Settings className="h-4 w-4" />
              </Link>
              <Button
                variante="fantasma"
                tamanho="sm"
                className="hidden lg:inline-flex"
                onClick={() => signOut({ callbackUrl: "/entrar" })}
              >
                Sair
              </Button>
            </>
          ) : visitante ? (
            <div className="flex items-center gap-2">
              <Link
                href="/entrar"
                className="px-2 py-2 text-sm font-medium text-fg-muted hover:text-fg"
              >
                Entrar
              </Link>
              <Link href="/cadastro" className={cn(buttonClasses("primaria", "sm"), "hidden sm:inline-flex")}>
                Criar conta
              </Link>
            </div>
          ) : null}

          {autenticado || visitante ? (
            <button
              type="button"
              onClick={() => setMenuAbertoEm(menuAberto ? null : (caminho ?? ""))}
              aria-expanded={menuAberto}
              aria-controls="menu-do-cabecalho"
              aria-label={menuAberto ? "Fechar menu" : "Abrir menu"}
              className="flex h-10 w-10 items-center justify-center rounded-md text-fg-muted hover:bg-bg-subtle hover:text-fg lg:hidden"
            >
              {menuAberto ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </button>
          ) : null}
        </div>
      </div>

      {menuAberto ? (
        <>
          <button
            type="button"
            tabIndex={-1}
            aria-label="Fechar menu"
            onClick={() => setMenuAbertoEm(null)}
            className="fixed inset-x-0 bottom-0 top-16 -z-10 cursor-default bg-black/40 lg:hidden"
          />
          <div
            id="menu-do-cabecalho"
            className="absolute inset-x-0 top-full max-h-[calc(100dvh-4rem)] overflow-y-auto overscroll-contain border-b border-border bg-surface shadow-md lg:hidden"
          >
            <div className="mx-auto max-w-5xl space-y-4 px-4 py-4 sm:px-6">
              {autenticado ? (
                <nav aria-label="Principal" className="grid grid-cols-1 gap-1 sm:grid-cols-2">
                  {LINKS_DO_MENU.map(({ href, rotulo }) => {
                    const ativo = estaNaRota(caminho, href);
                    return (
                      <Link
                        key={href}
                        href={href}
                        aria-current={ativo ? "page" : undefined}
                        className={cn(
                          "flex min-h-11 items-center rounded-lg px-3 text-base font-medium",
                          ativo
                            ? "bg-primary-soft-bg text-primary-soft-fg"
                            : "text-fg hover:bg-bg-subtle"
                        )}
                      >
                        {rotulo}
                      </Link>
                    );
                  })}
                  <Link
                    href="/configuracoes"
                    aria-current={estaNaRota(caminho, "/configuracoes") ? "page" : undefined}
                    className={cn(
                      "flex min-h-11 items-center gap-2 rounded-lg px-3 text-base font-medium",
                      estaNaRota(caminho, "/configuracoes")
                        ? "bg-primary-soft-bg text-primary-soft-fg"
                        : "text-fg hover:bg-bg-subtle"
                    )}
                  >
                    <Settings className="h-4 w-4" /> Configurações
                  </Link>
                </nav>
              ) : (
                <Link href="/cadastro" className={cn(buttonClasses("primaria", "lg"), "w-full")}>
                  Criar conta
                </Link>
              )}

              <div className="flex items-center justify-between gap-3 border-t border-border pt-4">
                <span className="text-sm font-medium text-fg-muted">Tema</span>
                <ThemeToggle />
              </div>

              {autenticado ? (
                <Button
                  variante="secundaria"
                  tamanho="lg"
                  className="w-full"
                  onClick={() => signOut({ callbackUrl: "/entrar" })}
                >
                  <LogOut className="h-4 w-4" /> Sair
                </Button>
              ) : null}
            </div>
          </div>
        </>
      ) : null}
    </header>
  );
}

// Só considera o menu aberto se foi aberto nesta mesma página.
function menuEstaAberto(abertoEm: string | null, caminho: string | null) {
  return abertoEm !== null && abertoEm === (caminho ?? "");
}
