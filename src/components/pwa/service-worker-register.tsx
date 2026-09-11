"use client";

import { useEffect } from "react";

// Registra o service worker só em produção: em desenvolvimento, o Next usa
// HMR/recarregamento de módulos que um service worker em cache-first
// atrapalharia (ficaria servindo JS/CSS antigos depois de cada mudança).
// Falha ao registrar não pode quebrar o app — o portal funciona normalmente
// sem suporte offline, só perde esse extra.
export function ServiceWorkerRegister() {
  useEffect(() => {
    if (process.env.NODE_ENV !== "production") return;
    if (!("serviceWorker" in navigator)) return;

    navigator.serviceWorker.register("/sw.js").catch(() => {
      // Suporte offline é um extra, não uma dependência do app funcionar.
    });
  }, []);

  return null;
}
