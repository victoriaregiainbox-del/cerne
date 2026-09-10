"use client";

import { useState, type FormEvent } from "react";
import { signIn } from "next-auth/react";
import { useRouter, useSearchParams } from "next/navigation";

import { GoogleIcon } from "@/components/icons/google-icon";
import { Button } from "@/components/ui/button";
import { Input, Label, ErrorText } from "@/components/ui/input";
import { Card } from "@/components/ui/card";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = searchParams.get("callbackUrl") ?? "/painel";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setErro(null);
    setEnviando(true);

    const resultado = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    setEnviando(false);

    if (resultado?.error) {
      setErro("E-mail ou senha incorretos.");
      return;
    }

    router.push(callbackUrl);
    router.refresh();
  }

  return (
    <Card className="w-full max-w-sm space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold text-fg">Entrar no Cerne</h1>
        <p className="text-sm text-fg-muted">
          Continue sua rotina de estudos de onde parou.
        </p>
      </div>

      <Button
        type="button"
        variante="secundaria"
        className="w-full"
        onClick={() => signIn("google", { callbackUrl })}
      >
        <GoogleIcon className="h-5 w-5" />
        Entrar com Google
      </Button>

      <div className="flex items-center gap-3 text-xs text-fg-subtle">
        <div className="h-px flex-1 bg-border" />
        ou com e-mail e senha
        <div className="h-px flex-1 bg-border" />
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

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <Label htmlFor="password">Senha</Label>
            <a href="/recuperar-senha" className="text-xs font-medium text-fg-muted hover:text-fg hover:underline">
              Esqueci minha senha
            </a>
          </div>
          <Input
            id="password"
            name="password"
            type="password"
            required
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
        </div>

        {erro ? <ErrorText>{erro}</ErrorText> : null}

        <Button type="submit" disabled={enviando} className="w-full">
          {enviando ? "Entrando..." : "Entrar"}
        </Button>
      </form>

      <p className="text-center text-sm text-fg-muted">
        Ainda não tem conta?{" "}
        <a href="/cadastro" className="font-medium text-fg hover:underline">
          Cadastre-se
        </a>
      </p>
    </Card>
  );
}
