import { Suspense } from "react";

import { ResetPasswordForm } from "@/components/auth/reset-password-form";

export const metadata = {
  title: "Redefinir senha — Cerne",
};

export default function RedefinirSenhaPage() {
  return (
    <main className="flex flex-1 items-center justify-center bg-zinc-50 px-4 py-16 dark:bg-black">
      <Suspense>
        <ResetPasswordForm />
      </Suspense>
    </main>
  );
}
