"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { X } from "lucide-react";

import { cn } from "@/lib/cn";

export interface ConquistaDesbloqueada {
  key: string;
  title: string;
  description: string;
  iconSvg: string;
}

interface ToastAtivo extends ConquistaDesbloqueada {
  id: string;
  saindo: boolean;
}

interface ToastContextValue {
  notificarConquistas: (conquistas: ConquistaDesbloqueada[]) => void;
}

const ToastContext = createContext<ToastContextValue | null>(null);

const DURACAO_VISIVEL_MS = 6000;
const DURACAO_SAIDA_MS = 200;

// Provedor mínimo de notificações — o Cerne não tinha nenhum sistema de
// toast antes desta fase. Escolhido em vez de um componente por chamador
// porque as 4 ações que desbloqueiam conquistas (sessão, revisão, simulado,
// tópico concluído) estão em telas completamente diferentes; um contexto
// único montado uma vez em layout.tsx evita reimplementar a fila e a
// animação quatro vezes.
export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastAtivo[]>([]);
  const timers = useRef(new Map<string, ReturnType<typeof setTimeout>>());

  const remover = useCallback((id: string) => {
    setToasts((atual) => atual.map((t) => (t.id === id ? { ...t, saindo: true } : t)));
    const timeoutSaida = setTimeout(() => {
      setToasts((atual) => atual.filter((t) => t.id !== id));
      timers.current.delete(id);
    }, DURACAO_SAIDA_MS);
    timers.current.set(id, timeoutSaida);
  }, []);

  const notificarConquistas = useCallback(
    (conquistas: ConquistaDesbloqueada[]) => {
      if (conquistas.length === 0) return;

      const novos = conquistas.map((conquista) => ({
        ...conquista,
        id: `${conquista.key}-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        saindo: false,
      }));

      setToasts((atual) => [...atual, ...novos]);

      for (const novo of novos) {
        const timeoutAutomatico = setTimeout(() => remover(novo.id), DURACAO_VISIVEL_MS);
        timers.current.set(novo.id, timeoutAutomatico);
      }
    },
    [remover]
  );

  useEffect(() => {
    const mapaTimers = timers.current;
    return () => {
      mapaTimers.forEach((timeout) => clearTimeout(timeout));
    };
  }, []);

  const valor = useMemo(() => ({ notificarConquistas }), [notificarConquistas]);

  return (
    <ToastContext.Provider value={valor}>
      {children}
      <div
        aria-live="polite"
        className="pointer-events-none fixed inset-x-0 bottom-0 z-[60] flex flex-col items-center gap-2 p-4 sm:items-end"
      >
        {toasts.map((toast) => (
          <div
            key={toast.id}
            role="status"
            className={cn(
              "pointer-events-auto flex w-full max-w-sm items-start gap-3 rounded-xl border border-primary/30 bg-primary-soft-bg p-4 text-primary-soft-fg shadow-md transition-all duration-200 ease-out",
              toast.saindo ? "translate-y-2 opacity-0" : "translate-y-0 opacity-100"
            )}
          >
            <span
              className="mt-0.5 h-6 w-6 shrink-0 text-primary-soft-fg [&_svg]:h-6 [&_svg]:w-6"
              dangerouslySetInnerHTML={{ __html: toast.iconSvg }}
            />
            <div className="min-w-0 flex-1 space-y-0.5">
              <p className="text-xs font-medium uppercase tracking-wide opacity-80">
                Conquista desbloqueada
              </p>
              <p className="font-semibold">{toast.title}</p>
              <p className="text-sm opacity-90">{toast.description}</p>
            </div>
            <button
              type="button"
              onClick={() => remover(toast.id)}
              className="shrink-0 rounded-md p-1 opacity-70 hover:opacity-100"
              aria-label="Fechar notificação"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const contexto = useContext(ToastContext);
  if (!contexto) {
    throw new Error("useToast precisa estar dentro de um ToastProvider");
  }
  return contexto;
}
