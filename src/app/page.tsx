import Link from "next/link";

import { buttonClasses } from "@/components/ui/button";
import { CerneLogo } from "@/components/icons/cerne-logo";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-8 bg-bg-subtle px-6 text-center">
      <div className="space-y-4">
        <CerneLogo className="mx-auto h-14 w-14 text-primary" />
        <h1 className="text-4xl font-semibold tracking-tight text-fg">Cerne</h1>
        <p className="max-w-md text-fg-muted">
          O núcleo em volta do qual seus estudos crescem: estrutura profunda,
          cronograma, revisão espaçada e o registro do seu progresso, tudo em
          um só lugar.
        </p>
      </div>

      <div className="flex gap-4">
        <Link href="/cadastro" className={buttonClasses("primaria", "lg")}>
          Criar conta
        </Link>
        <Link href="/entrar" className={buttonClasses("secundaria", "lg")}>
          Entrar
        </Link>
      </div>
    </main>
  );
}
