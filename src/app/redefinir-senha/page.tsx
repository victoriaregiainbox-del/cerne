import { Suspense } from "react";

import { ResetPasswordForm } from "@/components/auth/reset-password-form";

export const metadata = {
  title: "Redefinir senha — Cerne",
};

export default function RedefinirSenhaPage() {
  return (
    <main className="flex flex-1 items-center justify-center bg-bg-subtle px-4 py-8 sm:py-16">
      <Suspense>
        <ResetPasswordForm />
      </Suspense>
    </main>
  );
}
