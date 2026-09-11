// Gera os ícones do manifesto PWA (public/icons/*.png) a partir da mesma
// geometria do CerneLogo (src/components/icons/cerne-logo.tsx — "anéis de
// crescimento em volta de um núcleo sólido").
//
// O componente React usa `currentColor` (herda a cor do texto/tema), o que
// não existe fora de uma página renderizada — um ícone de manifesto precisa
// de cores literais e de um fundo sólido (não transparente). Por isso este
// script não importa o componente: reconstrói a mesma geometria em SVG puro,
// com fundo `--primary` e traço `--primary-fg` (os valores do tema claro em
// src/app/globals.css), e rasteriza com `sharp` (já usado indiretamente pelo
// próprio Next.js na otimização de imagens, então não é uma dependência nova
// de verdade — só passou a constar explicitamente no package.json).
//
// Rodar de novo sempre que o logo mudar: `node scripts/gerar-icones-pwa.mjs`.
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import sharp from "sharp";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DESTINO = path.join(__dirname, "..", "public", "icons");

const COR_FUNDO = "#c2410c"; // --primary (tema claro)
const COR_TRACO = "#ffffff"; // --primary-fg (tema claro)

// Ícone "any": conteúdo ocupa a tela toda (mesma proporção usada no resto do
// app, ex.: cabeçalho), sem margem de segurança — o SO pode recortar em
// formatos variados (círculo, squircle etc.), mas isso já é esperado para
// ícones "any".
function svgIconeCheio() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24">
  <rect width="24" height="24" fill="${COR_FUNDO}"/>
  <circle cx="12" cy="12" r="3.2" fill="${COR_TRACO}"/>
  <circle cx="12" cy="12" r="7" fill="none" stroke="${COR_TRACO}" stroke-opacity="0.55" stroke-width="2"/>
  <circle cx="12" cy="12" r="10.2" fill="none" stroke="${COR_TRACO}" stroke-opacity="0.3" stroke-width="2"/>
</svg>`;
}

// Ícone "maskable": precisa manter todo conteúdo relevante dentro da "safe
// zone" central (~80% do canvas), porque o SO pode recortar o ícone em
// qualquer forma (círculo, squircle, etc.) e cortar o que estiver fora dela.
// Aqui isso é feito ampliando o viewBox (de 24x24 para 40x40, mantendo o
// conteúdo original centralizado) em vez de encolher a geometria — o fundo
// sólido cobre o canvas inteiro.
function svgIconeMascaravel() {
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-8 -8 40 40">
  <rect x="-8" y="-8" width="40" height="40" fill="${COR_FUNDO}"/>
  <circle cx="12" cy="12" r="3.2" fill="${COR_TRACO}"/>
  <circle cx="12" cy="12" r="7" fill="none" stroke="${COR_TRACO}" stroke-opacity="0.55" stroke-width="2"/>
  <circle cx="12" cy="12" r="10.2" fill="none" stroke="${COR_TRACO}" stroke-opacity="0.3" stroke-width="2"/>
</svg>`;
}

async function gerar(svg, tamanho, nomeArquivo) {
  const buffer = Buffer.from(svg);
  const png = await sharp(buffer, { density: 384 }).resize(tamanho, tamanho).png().toBuffer();
  await writeFile(path.join(DESTINO, nomeArquivo), png);
  console.log(`gerado: public/icons/${nomeArquivo} (${tamanho}x${tamanho})`);
}

async function main() {
  await mkdir(DESTINO, { recursive: true });
  await gerar(svgIconeCheio(), 192, "icon-192.png");
  await gerar(svgIconeCheio(), 512, "icon-512.png");
  await gerar(svgIconeMascaravel(), 512, "icon-512-maskable.png");
}

main().catch((erro) => {
  console.error(erro);
  process.exit(1);
});
