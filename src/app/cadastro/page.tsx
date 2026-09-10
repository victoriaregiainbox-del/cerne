import { RegisterForm } from "@/components/auth/register-form";

export const metadata = {
  title: "Criar conta — Cerne",
};

export default function CadastroPage() {
  return (
    <main className="flex flex-1 items-center justify-center bg-zinc-50 px-4 py-16 dark:bg-black">
      <RegisterForm />
    </main>
  );
}
