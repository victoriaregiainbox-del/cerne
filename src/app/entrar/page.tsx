import { Suspense } from "react";

import { LoginForm } from "@/components/auth/login-form";

export const metadata = {
  title: "Entrar — Cerne",
};

export default function EntrarPage() {
  return (
    <main className="flex flex-1 items-center justify-center bg-bg-subtle px-4 py-8 sm:py-16">
      <Suspense>
        <LoginForm />
      </Suspense>
    </main>
  );
}
