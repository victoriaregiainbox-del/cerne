import Link from "next/link";

export default function Home() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center gap-8 bg-zinc-50 px-6 text-center dark:bg-black">
      <div className="space-y-3">
        <h1 className="text-4xl font-semibold tracking-tight text-zinc-900 dark:text-zinc-50">
          Cerne
        </h1>
        <p className="max-w-md text-zinc-600 dark:text-zinc-400">
          O núcleo em volta do qual seus estudos crescem: estrutura profunda,
          cronograma, revisão espaçada e o registro do seu progresso, tudo em
          um só lugar.
        </p>
      </div>

      <div className="flex gap-4">
        <Link
          href="/cadastro"
          className="rounded-lg bg-zinc-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-zinc-800 dark:bg-zinc-50 dark:text-zinc-900 dark:hover:bg-zinc-200"
        >
          Criar conta
        </Link>
        <Link
          href="/entrar"
          className="rounded-lg border border-zinc-300 px-5 py-2.5 text-sm font-medium text-zinc-800 hover:bg-zinc-100 dark:border-zinc-700 dark:text-zinc-100 dark:hover:bg-zinc-900"
        >
          Entrar
        </Link>
      </div>
    </main>
  );
}
