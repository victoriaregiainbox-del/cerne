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

export type ThemePreference = "claro" | "escuro" | "sistema";
type TemaResolvido = "claro" | "escuro";

interface ThemeContextValue {
  preferencia: ThemePreference;
  resolvido: TemaResolvido;
  definirPreferencia: (preferencia: ThemePreference) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

function lerPreferenciaAtual(): ThemePreference {
  if (typeof document === "undefined") return "sistema";
  const atual = document.documentElement.getAttribute("data-theme-preferencia");
  return atual === "claro" || atual === "escuro" ? atual : "sistema";
}

function lerResolvidoAtual(): TemaResolvido {
  if (typeof document === "undefined") return "claro";
  return document.documentElement.getAttribute("data-theme") === "escuro" ? "escuro" : "claro";
}

function aplicarTema(preferencia: ThemePreference) {
  const escuroNoSistema = window.matchMedia("(prefers-color-scheme: dark)").matches;
  const resolvido: TemaResolvido =
    preferencia === "sistema" ? (escuroNoSistema ? "escuro" : "claro") : preferencia;

  document.documentElement.setAttribute("data-theme", resolvido);
  document.documentElement.setAttribute("data-theme-preferencia", preferencia);
  return resolvido;
}

export function ThemeProvider({ children }: { children: ReactNode }) {
  const { data: session, status } = useSession();

  // Começa com o mesmo valor que o servidor renderiza ("sistema"/"claro"),
  // mesmo sabendo que o script anti-flash já deixou o atributo certo no
  // <html>. Ler o DOM aqui deixaria a primeira renderização do cliente
  // diferente da do servidor, o que o React acusaria como erro de
  // hidratação. Em vez disso, sincroniza com o valor real logo depois de
  // montar (useEffect abaixo), quando essa diferença já é esperada.
  const [preferencia, setPreferencia] = useState<ThemePreference>("sistema");
  const [resolvido, setResolvido] = useState<TemaResolvido>("claro");

  useEffect(() => {
    queueMicrotask(() => {
      setPreferencia(lerPreferenciaAtual());
      setResolvido(lerResolvidoAtual());
    });
  }, []);

  const definirPreferencia = useCallback(
    (novaPreferencia: ThemePreference) => {
      setPreferencia(novaPreferencia);
      setResolvido(aplicarTema(novaPreferencia));

      try {
        localStorage.setItem("cerne-tema", novaPreferencia);
      } catch {
        // Armazenamento indisponível (modo privado, etc.) — o tema ainda
        // funciona nesta visita, só não é lembrado na próxima.
      }

      if (status === "authenticated") {
        fetch("/api/usuario/preferencias", {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ theme: novaPreferencia }),
        }).catch(() => {
          // Sincronizar entre dispositivos é um extra; falhar aqui não pode
          // quebrar a troca de tema local.
        });
      }
    },
    [status]
  );

  // Segue mudanças do tema do sistema operacional enquanto a preferência for
  // "sistema".
  useEffect(() => {
    const consulta = window.matchMedia("(prefers-color-scheme: dark)");
    function aoMudar() {
      if (lerPreferenciaAtual() === "sistema") {
        setResolvido(aplicarTema("sistema"));
      }
    }
    consulta.addEventListener("change", aoMudar);
    return () => consulta.removeEventListener("change", aoMudar);
  }, []);

  // Se a pessoa logou num dispositivo novo (sem preferência local salva),
  // aplica o tema salvo na conta dela.
  useEffect(() => {
    if (status !== "authenticated") return;
    try {
      if (localStorage.getItem("cerne-tema")) return;
    } catch {
      return;
    }

    const temaDaConta = session?.user as { theme?: string } | undefined;
    const valor = temaDaConta?.theme?.toLowerCase();
    if (valor === "claro" || valor === "escuro" || valor === "sistema") {
      // Adiado para fora do corpo síncrono do efeito: aqui estamos
      // reagindo à sessão carregada, não sincronizando estado a cada
      // renderização, e o adiamento evita a cascata de re-renders que o
      // lint de efeitos aponta.
      queueMicrotask(() => definirPreferencia(valor));
    }
  }, [status, session, definirPreferencia]);

  const valor = useMemo(
    () => ({ preferencia, resolvido, definirPreferencia }),
    [preferencia, resolvido, definirPreferencia]
  );

  return <ThemeContext.Provider value={valor}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const contexto = useContext(ThemeContext);
  if (!contexto) {
    throw new Error("useTheme precisa estar dentro de um ThemeProvider");
  }
  return contexto;
}
