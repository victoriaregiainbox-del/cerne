import { WifiOff } from "lucide-react";

// Página de reserva mostrada pelo service worker (public/sw.js) quando uma
// navegação falha sem internet e não existe uma cópia em cache da página
// pedida. Deliberadamente simples e sem dados dinâmicos — o service worker só
// põe páginas públicas (/, /entrar, /cadastro e esta) em cache, nunca telas
// autenticadas com dados da pessoa, então esta página nunca precisa de sessão
// nem de banco.
export const metadata = {
  title: "Sem conexão — Cerne",
};

export default function OfflinePage() {
  return (
    <main className="flex flex-1 flex-col items-center justify-center px-6 py-16">
      <div className="flex flex-col items-center gap-3 rounded-xl border border-dashed border-border-strong bg-bg-subtle px-6 py-12 text-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-surface text-fg-muted [&_svg]:h-6 [&_svg]:w-6">
          <WifiOff aria-hidden="true" />
        </div>
        <div className="max-w-sm space-y-1">
          <p className="font-medium text-fg">Você está sem conexão</p>
          <p className="text-sm text-fg-muted">
            Não foi possível carregar esta página porque o Cerne não guarda dados pessoais para uso
            offline. Assim que a internet voltar, tente novamente.
          </p>
        </div>
      </div>
    </main>
  );
}
