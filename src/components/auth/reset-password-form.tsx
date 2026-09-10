"use client";

import { useState, type FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { ShieldAlert, CheckCircle2 } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input, Label, ErrorText, HelperText } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { EmptyState } from "@/components/ui/empty-state";

const MENSAGENS_ERRO: Record<string, string> = {
  token_invalido_ou_expirado:
    "Este link expirou ou já foi usado. Peça um novo link.",
  dados_invalidos: "Confira os dados informados.",
};

export function ResetPasswordForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const token = searchParams.get("token");
  const email = searchParams.get("email");

  const [password, setPassword] = useState("");
  const [erro, setErro] = useState<string | null>(null);
  const [enviando, setEnviando] = useState(false);
  const [sucesso, setSucesso] = useState(false);

  if (!token || !email) {
    return (
      <Card className="w-full max-w-sm">
        <EmptyState
          icone={<ShieldAlert />}
          titulo="Link inválido"
          descricao="Peça um novo link de redefinição de senha."
          acao={
            <a href="/recuperar-senha" className="text-sm font-medium text-fg hover:underline">
              Recuperar senha
            </a>
          }
        />
      </Card>
    );
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setErro(null);
    setEnviando(true);

    const resposta = await fetch("/api/auth/redefinir-senha", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ token, email, password }),
    });

    setEnviando(false);

    if (!resposta.ok) {
      const corpo = await resposta.json().catch(() => ({}));
      setErro(MENSAGENS_ERRO[corpo.error] ?? "Não foi possível redefinir a senha.");
      return;
    }

    setSucesso(true);
    setTimeout(() => router.push("/entrar"), 2000);
  }

  if (sucesso) {
    return (
      <Card className="w-full max-w-sm">
        <EmptyState
          icone={<CheckCircle2 />}
          titulo="Senha redefinida"
          descricao="Você já pode entrar com a nova senha."
        />
      </Card>
    );
  }

  return (
    <Card className="w-full max-w-sm space-y-6">
      <h1 className="text-2xl font-semibold text-fg">Escolher nova senha</h1>

      <form onSubmit={handleSubmit} className="space-y-4" noValidate>
        <div className="space-y-1.5">
          <Label htmlFor="password">Nova senha</Label>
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
          {enviando ? "Salvando..." : "Salvar nova senha"}
        </Button>
      </form>
    </Card>
  );
}
