import type { Metadata, Viewport } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";

import { AuthSessionProvider } from "@/components/providers/session-provider";
import { ThemeProvider } from "@/components/providers/theme-provider";
import { PreferenciaTraducaoProvider } from "@/components/providers/preferencia-traducao-provider";
import { TooltipProvider } from "@/components/ui/tooltip";
import { ToastProvider } from "@/components/ui/toast";
import { SiteHeader } from "@/components/layout/site-header";
import { THEME_INIT_SCRIPT } from "@/lib/design/theme-script";
import { ServiceWorkerRegister } from "@/components/pwa/service-worker-register";
import { InstallPromptBanner } from "@/components/pwa/install-prompt-banner";
import { TraducaoGlobalProvider } from "@/components/translation/traducao-global-provider";
import { auth } from "@/lib/auth/auth";
import { obterPreferenciaTraducao } from "@/lib/translation/preferencia-service";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Cerne — portal de estudos",
  description: "Organize sua rotina de estudos e acompanhe seu crescimento.",
  manifest: "/manifest.json",
  appleWebApp: {
    capable: true,
    title: "Cerne",
    statusBarStyle: "default",
  },
};

// Cor da barra de endereço/status (navegador mobile e app instalado). Usa o
// token --primary do tema claro (src/app/globals.css) — o manifesto (PWA
// instalado) não acompanha a troca de tema em tempo real, então fixamos o
// valor do tema claro, o mesmo critério já usado nos ícones gerados por
// scripts/gerar-icones-pwa.mjs.
export const viewport: Viewport = {
  themeColor: "#c2410c",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const session = await auth();
  const preferenciaTraducao = session?.user?.id ? await obterPreferenciaTraducao(session.user.id) : true;

  return (
    <html
      lang="pt-BR"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: THEME_INIT_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col bg-bg text-fg">
        <a
          href="#conteudo-principal"
          className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[100] focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-primary-fg"
        >
          Pular para o conteúdo
        </a>
        <ServiceWorkerRegister />
        <AuthSessionProvider>
          <ThemeProvider>
            <PreferenciaTraducaoProvider valorInicialServidor={preferenciaTraducao}>
              <TooltipProvider>
                <ToastProvider>
                  <SiteHeader />
                  <div id="conteudo-principal" className="flex flex-1 flex-col">
                    {children}
                  </div>
                  <InstallPromptBanner />
                  <TraducaoGlobalProvider />
                </ToastProvider>
              </TooltipProvider>
            </PreferenciaTraducaoProvider>
          </ThemeProvider>
        </AuthSessionProvider>
      </body>
    </html>
  );
}
