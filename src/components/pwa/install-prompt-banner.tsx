"use client";

import { useEffect, useState } from "react";
import { Download, X } from "lucide-react";

import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const CHAVE_DISPENSADO = "cerne-instalar-dispensado";

// O navegador só dispara "beforeinstallprompt" quando decide que a página é
// instalável (manifesto + service worker válidos); o tipo não faz parte do
// lib.dom.d.ts do TypeScript ainda, então é declarado à mão aqui.
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

function lerDispensado() {
  try {
    return localStorage.getItem(CHAVE_DISPENSADO) === "1";
  } catch {
    return false;
  }
}

function salvarDispensado() {
  try {
    localStorage.setItem(CHAVE_DISPENSADO, "1");
  } catch {
    // Sem armazenamento disponível (modo privado etc.) — o banner pode
    // voltar a aparecer na próxima visita, não é grave.
  }
}

// Convite discreto e dispensável para instalar o Cerne como app (tela
// inicial do celular, app instalado no computador) — mesma ideia de
// "lembrar a escolha em localStorage" já usada pela preferência de tema
// (ThemeProvider), sem reaparecer a cada visita depois de dispensado.
export function InstallPromptBanner() {
  const [evento, setEvento] = useState<BeforeInstallPromptEvent | null>(null);
  const [visivel, setVisivel] = useState(false);

  useEffect(() => {
    if (lerDispensado()) return;

    function aoFicarInstalavel(e: Event) {
      e.preventDefault();
      setEvento(e as BeforeInstallPromptEvent);
      setVisivel(true);
    }

    window.addEventListener("beforeinstallprompt", aoFicarInstalavel);
    return () => window.removeEventListener("beforeinstallprompt", aoFicarInstalavel);
  }, []);

  function dispensar() {
    setVisivel(false);
    salvarDispensado();
  }

  async function instalar() {
    if (!evento) return;
    await evento.prompt();
    await evento.userChoice;
    setVisivel(false);
    salvarDispensado();
  }

  if (!visivel) return null;

  return (
    <Card className="fixed bottom-4 right-4 z-40 flex w-[calc(100vw-2rem)] max-w-xs items-start gap-3 print:hidden">
      <div className="flex-1 space-y-2">
        <p className="text-sm font-medium text-fg">Instalar o Cerne</p>
        <p className="text-xs text-fg-muted">
          Acesse mais rápido, direto da tela inicial do seu aparelho.
        </p>
        <div className="flex gap-2">
          <Button tamanho="sm" onClick={instalar}>
            <Download className="h-4 w-4" /> Instalar
          </Button>
          <Button tamanho="sm" variante="fantasma" onClick={dispensar}>
            Agora não
          </Button>
        </div>
      </div>
      <button
        type="button"
        onClick={dispensar}
        aria-label="Fechar aviso de instalação"
        className="shrink-0 rounded p-1 text-fg-subtle hover:bg-bg-subtle hover:text-fg"
      >
        <X className="h-4 w-4" />
      </button>
    </Card>
  );
}
