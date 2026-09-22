"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useSession } from "next-auth/react";

import { definirPreferenciaTraducaoAtivada } from "@/lib/translation/preferencia-estado";
import { atualizarPreferenciaTraducaoAction } from "@/lib/translation/preferencia-actions";

const CHAVE_LOCAL = "cerne-traducao-hover";

interface ContextoValor {
  ativado: boolean;
  alternar: (ativado: boolean) => void;
}

const Contexto = createContext<ContextoValor | null>(null);

// Mesma ideia de armazenamento duplo do ThemeProvider: instantâneo no
// dispositivo atual (localStorage) e sincronizado com a conta (banco) para
// funcionar também em outro aparelho. A diferença é que aqui não há risco de
// "flash" visual a evitar — o valor só afeta o balão de tradução, que nunca
// aparece antes da hidratação de qualquer forma.
export function PreferenciaTraducaoProvider({
  children,
  valorInicialServidor,
}: {
  children: ReactNode;
  valorInicialServidor: boolean;
}) {
  const { status } = useSession();
  const [ativado, setAtivado] = useState(valorInicialServidor);

  useEffect(() => {
    definirPreferenciaTraducaoAtivada(valorInicialServidor);
  }, [valorInicialServidor]);

  useEffect(() => {
    try {
      const local = localStorage.getItem(CHAVE_LOCAL);
      if (local === "0" || local === "1") {
        const valor = local === "1";
        queueMicrotask(() => {
          setAtivado(valor);
          definirPreferenciaTraducaoAtivada(valor);
        });
      }
    } catch {
      // Armazenamento indisponível (modo privado) — segue com o valor do servidor.
    }
  }, []);

  const alternar = useCallback(
    (valor: boolean) => {
      setAtivado(valor);
      definirPreferenciaTraducaoAtivada(valor);
      try {
        localStorage.setItem(CHAVE_LOCAL, valor ? "1" : "0");
      } catch {
        // Sem persistência local nesta visita — tudo bem, ainda funciona.
      }
      if (status === "authenticated") {
        atualizarPreferenciaTraducaoAction(valor).catch(() => {
          // Sincronizar com a conta é um extra; falhar aqui não desfaz a
          // troca já aplicada localmente.
        });
      }
    },
    [status]
  );

  const valorContexto = useMemo(() => ({ ativado, alternar }), [ativado, alternar]);

  return <Contexto.Provider value={valorContexto}>{children}</Contexto.Provider>;
}

export function usePreferenciaTraducao() {
  const contexto = useContext(Contexto);
  if (!contexto) {
    throw new Error("usePreferenciaTraducao precisa estar dentro de um PreferenciaTraducaoProvider");
  }
  return contexto;
}
