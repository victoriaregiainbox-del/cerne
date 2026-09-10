import { Suspense } from "react";

import { LoginForm } from "@/components/auth/login-form";

export const metadata = {
  title: "Entrar — Cerne",
};

export default function EntrarPage() {
  return (
    <main className="flex flex-1 items-center justify-center bg-zinc-50 px-4 py-16 dark:bg-black">
      <Suspense>
        <LoginForm />
      </Suspense>
    </main>
  );
}
