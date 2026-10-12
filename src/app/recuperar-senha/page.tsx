import { ForgotPasswordForm } from "@/components/auth/forgot-password-form";

export const metadata = {
  title: "Recuperar senha — Cerne",
};

export default function RecuperarSenhaPage() {
  return (
    <main className="flex flex-1 items-center justify-center bg-bg-subtle px-4 py-8 sm:py-16">
      <ForgotPasswordForm />
    </main>
  );
}
