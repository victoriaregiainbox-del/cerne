// Service worker do Cerne — suporte offline básico (Fase 8 — Acabamento).
//
// Escopo deliberadamente pequeno: cache do "shell" estático do app
// (JS/CSS/fontes/ícones gerados pelo build) e uma página de reserva honesta
// quando não há internet — não um cache completo de dados autenticados.
// Cachear telas com dados da pessoa (trilhas, progresso, anotações...) as
// deixaria parecendo "ao vivo" quando na verdade estariam congeladas na
// última visita, o que é pior do que uma tela de "sem conexão" clara. Por
// isso só as páginas públicas abaixo entram em cache.
const VERSAO = "v2";
const CACHE_ESTATICO = `cerne-estatico-${VERSAO}`;
const CACHE_PAGINAS = `cerne-paginas-${VERSAO}`;
const URL_OFFLINE = "/offline";

// Únicas rotas de navegação cacheadas: nenhuma exige login e nenhuma mostra
// dado pessoal.
const CAMINHOS_PUBLICOS = new Set(["/", "/entrar", "/cadastro", URL_OFFLINE]);

const CACHES_VALIDOS = new Set([CACHE_ESTATICO, CACHE_PAGINAS]);

self.addEventListener("install", (evento) => {
  evento.waitUntil(
    caches
      .open(CACHE_PAGINAS)
      .then((cache) => cache.addAll([...CAMINHOS_PUBLICOS]))
      .catch(() => {
        // Se alguma rota pública falhar ao pré-cachear (ex.: build ainda
        // subindo), o resto do service worker continua funcionando —
        // o cache dela só é preenchido na próxima visita bem-sucedida.
      })
  );
  self.skipWaiting();
});

self.addEventListener("activate", (evento) => {
  evento.waitUntil(
    caches
      .keys()
      .then((chaves) => Promise.all(chaves.filter((chave) => !CACHES_VALIDOS.has(chave)).map((chave) => caches.delete(chave))))
      .then(() => self.clients.claim())
  );
});

function ehAssetEstatico(url) {
  if (url.pathname.startsWith("/_next/static/")) return true;
  if (url.pathname.startsWith("/icons/")) return true;
  return /\.(?:js|css|woff2?|ttf|otf|png|jpg|jpeg|svg|ico|webmanifest)$/.test(url.pathname);
}

self.addEventListener("fetch", (evento) => {
  const { request } = evento;
  if (request.method !== "GET") return;

  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;

  // Navegação (a pessoa abrindo/recarregando uma página): network-first,
  // com fallback para cache só nas rotas públicas, e para a página de
  // offline em qualquer outra rota (nunca uma tela autenticada congelada).
  if (request.mode === "navigate") {
    const cacheavel = CAMINHOS_PUBLICOS.has(url.pathname);

    evento.respondWith(
      fetch(request)
        .then((resposta) => {
          if (cacheavel && resposta.ok) {
            const copia = resposta.clone();
            caches.open(CACHE_PAGINAS).then((cache) => cache.put(request, copia));
          }
          return resposta;
        })
        .catch(async () => {
          if (cacheavel) {
            const emCache = await caches.match(request);
            if (emCache) return emCache;
          }
          const paginaOffline = await caches.match(URL_OFFLINE);
          return paginaOffline ?? Response.error();
        })
    );
    return;
  }

  // Assets estáticos do build (hash no nome do arquivo, então nunca ficam
  // desatualizados sob a mesma URL): cache-first, com atualização do cache
  // em segundo plano quando a rede responde.
  if (ehAssetEstatico(url)) {
    evento.respondWith(
      caches.match(request).then((emCache) => {
        const buscaNaRede = fetch(request)
          .then((resposta) => {
            if (resposta.ok) {
              const copia = resposta.clone();
              caches.open(CACHE_ESTATICO).then((cache) => cache.put(request, copia));
            }
            return resposta;
          })
          .catch(() => emCache);

        return emCache ?? buscaNaRede;
      })
    );
  }
});
