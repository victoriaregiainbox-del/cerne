"use client";

import { useState, type FormEvent } from "react";
import { MailCheck } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input, Label } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";

export function ForgotPasswordForm() {
  const [email, setEmail] = useState("");
  const [enviando, setEnviando] = useState(false);
  const [enviado, setEnviado] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setEnviando(true);

    await fetch("/api/auth/recuperar-senha", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email }),
    });

    setEnviando(false);
    setEnviado(true);
  }

  if (enviado) {
    return (
      <Card className="w-full max-w-sm">
        <EmptyState
          icone={<MailCheck />}
          titulo="Confira seu e-mail"
          descricao={`Se houver uma conta cadastrada com ${email}, enviamos um link para redefinir a senha.`}
          acao={
            <a href="/entrar" className="text-sm font-medium text-fg hover:underline">
              Voltar para o início
            </a>
          }
        />
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-sm space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold text-fg">Recuperar senha</h1>
        <p className="text-sm text-fg-muted">
          Informe o e-mail da sua conta para receber um link de redefinição.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="email">E-mail</Label>
          <Input
            id="email"
            name="email"
            type="email"
            required
            autoComplete="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
          />
        </div>

        <Button type="submit" disabled={enviando} className="w-full">
          {enviando ? "Enviando..." : "Enviar link de recuperação"}
        </Button>
      </form>

      <p className="text-center text-sm text-fg-muted">
        <a href="/entrar" className="font-medium text-fg hover:underline">
          Voltar para o início
        </a>
      </p>
    </Card>
  );
}
