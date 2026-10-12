"use client";

import { Suspense, useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Loader2, CheckCircle2, ShieldAlert } from "lucide-react";

import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";
import { buttonClasses } from "@/components/ui/button";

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
    <Card className="w-full max-w-sm">
      {estado === "verificando" && (
        <EmptyState
          icone={<Loader2 className="animate-spin" />}
          titulo="Confirmando seu e-mail"
          descricao="Isso leva só um instante."
        />
      )}
      {estado === "sucesso" && (
        <EmptyState
          icone={<CheckCircle2 />}
          titulo="E-mail confirmado"
          descricao="Sua conta está pronta. Você já pode entrar."
          acao={
            <a href="/entrar" className={buttonClasses("primaria", "sm")}>
              Entrar no Cerne
            </a>
          }
        />
      )}
      {estado === "erro" && (
        <EmptyState
          icone={<ShieldAlert />}
          titulo="Não foi possível confirmar"
          descricao="Este link pode ter expirado. Peça um novo link fazendo login novamente."
        />
      )}
    </Card>
  );
}

export default function VerificarEmailPage() {
  return (
    <main className="flex flex-1 items-center justify-center bg-bg-subtle px-4 py-8 sm:py-16">
      <Suspense>
        <VerificarEmailConteudo />
      </Suspense>
    </main>
  );
}
