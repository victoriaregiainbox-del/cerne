import { RegisterForm } from "@/components/auth/register-form";

export const metadata = {
  title: "Criar conta — Cerne",
};

export default function CadastroPage() {
  return (
    <main className="flex flex-1 items-center justify-center bg-bg-subtle px-4 py-16">
      <RegisterForm />
    </main>
  );
}
