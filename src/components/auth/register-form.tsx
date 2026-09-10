"use client";

import { useState, type FormEvent } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import { MailCheck } from "lucide-react";

import { GoogleIcon } from "@/components/icons/google-icon";
import { Button } from "@/components/ui/button";
import { Input, Label, ErrorText, HelperText } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";

const MENSAGENS_ERRO: Record<string, string> = {
  email_ja_cadastrado: "Já existe uma conta com este e-mail. Tente entrar.",
  dados_invalidos: "Confira os dados informados.",
};

export function RegisterForm() {
  const router = useRouter();

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [cadastrado, setCadastrado] = useState(false);

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setErro(null);
    setEnviando(true);

    const resposta = await fetch("/api/auth/registrar", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, email, password }),
    });

    if (!resposta.ok) {
      const corpo = await resposta.json().catch(() => ({}));
      setErro(MENSAGENS_ERRO[corpo.error] ?? "Não foi possível concluir o cadastro. Tente novamente.");
      setEnviando(false);
      return;
    }

    setCadastrado(true);
    setEnviando(false);
  }

  if (cadastrado) {
    return (
      <Card className="w-full max-w-sm">
        <EmptyState
          icone={<MailCheck />}
          titulo="Confira seu e-mail"
          descricao={`Enviamos um link de confirmação para ${email}. Confirme seu e-mail para começar a usar o Cerne.`}
          acao={
            <Button variante="secundaria" tamanho="sm" onClick={() => router.push("/entrar")}>
              Voltar para o início
            </Button>
          }
        />
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-sm space-y-6">
      <div className="space-y-1">
        <h1 className="text-2xl font-semibold text-fg">Criar conta no Cerne</h1>
        <p className="text-sm text-fg-muted">Leva menos de um minuto.</p>
      </div>

      <Button
        type="button"
        variante="secundaria"
        className="w-full"
        onClick={() => signIn("google", { callbackUrl: "/painel" })}
      >
        <GoogleIcon className="h-5 w-5" />
        Cadastrar com Google
      </Button>

      <div className="flex items-center gap-3 text-xs text-fg-subtle">
        <div className="h-px flex-1 bg-border" />
        ou com e-mail e senha
        <div className="h-px flex-1 bg-border" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="name">Nome</Label>
          <Input
            id="name"
            name="name"
            type="text"
            required
            autoComplete="name"
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
        </div>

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
          <Label htmlFor="password">Senha</Label>
          <Input
            id="password"
            name="password"
            type="password"
            required
            minLength={8}
            autoComplete="new-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
          />
          <HelperText>Pelo menos 8 caracteres.</HelperText>
        </div>

        {erro ? <ErrorText>{erro}</ErrorText> : null}

        <Button type="submit" disabled={enviando} className="w-full">
          {enviando ? "Criando conta..." : "Criar conta"}
        </Button>
      </form>

      <p className="text-center text-sm text-fg-muted">
        Já tem conta?{" "}
        <a href="/entrar" className="font-medium text-fg hover:underline">
          Entrar
        </a>
      </p>
    </Card>
  );
}
