"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

function VerificarEmailConteudo() {
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const email = searchParams.get("email");
  const camposValidos = Boolean(token && email);

  const [estado, setEstado] = useState<"verificando" | "sucesso" | "erro">(
    camposValidos ? "verificando" : "erro"
  );

  useEffect(() => {
    if (!camposValidos) return;

    fetch("/api/auth/verificar-email", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, email }),
    })
      .then((resposta) => setEstado(resposta.ok ? "sucesso" : "erro"))
      .catch(() => setEstado("erro"));
  }, [camposValidos, token, email]);

  return (
    <div className="w-full max-w-sm space-y-3 text-center">
      {estado === "verificando" && (
        <p className="text-sm text-zinc-500 dark:text-zinc-400">
          Confirmando seu e-mail...
        </p>
      )}
      {estado === "sucesso" && (
        <>
          <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
            E-mail confirmado
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Sua conta está pronta. Você já pode entrar.
          </p>
          <a
            href="/entrar"
            className="inline-block rounded-lg bg-zinc-900 px-4 py-2.5 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900"
          >
            Entrar no Cerne
          </a>
        </>
      )}
      {estado === "erro" && (
        <>
          <h1 className="text-2xl font-semibold text-zinc-900 dark:text-zinc-50">
            Não foi possível confirmar
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400">
            Este link pode ter expirado. Peça um novo link fazendo login novamente.
          </p>
        </>
      )}
    </div>
  );
}

export default function VerificarEmailPage() {
  return (
    <main className="flex flex-1 items-center justify-center bg-zinc-50 px-4 py-16 dark:bg-black">
      <Suspense>
        <VerificarEmailConteudo />
      </Suspense>
    </main>
  );
}
