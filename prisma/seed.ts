import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import * as lucide from "lucide-react";
import { PrismaClient, type Prisma } from "@prisma/client";

import { CATALOGO_CURADO } from "../src/lib/curriculum/catalog";
import { validarProfundidadeCurriculo } from "../src/lib/curriculum/validator";
import { CATALOGO_CONQUISTAS } from "../src/lib/growth/achievements-catalog";

const prisma = new PrismaClient();

// Gera o SVG estático de cada conquista a partir do mesmo conjunto de ícones
// (lucide-react) já usado no resto da interface, pra manter uma linguagem
// visual única — sem desenhar ícones à mão nem usar emoji. Isso só roda aqui,
// no seed: o app em produção lê a string já pronta em Achievement.iconSvg.
function renderizarIconeConquista(nomeIcone: string): string {
  const Icone = (lucide as unknown as Record<string, React.ComponentType<Record<string, unknown>>>)[nomeIcone];
  if (!Icone) throw new Error(`Ícone lucide "${nomeIcone}" não existe.`);

  const svg = renderToStaticMarkup(
    createElement(Icone, { strokeWidth: 2, "aria-hidden": "true" })
  );
  // O componente lucide gera width/height fixos em px — removidos para o
  // SVG herdar o tamanho do elemento que o envolve (via CSS) em vez de vir
  // travado em 24x24 na tela.
  return svg.replace(/\s(width|height)="24"/g, "");
}

async function main() {
  console.log(`Semeando ${CATALOGO_CURADO.length} currículos curados...`);

  for (const entrada of CATALOGO_CURADO) {
    const relatorio = validarProfundidadeCurriculo(entrada.blueprint);

    if (!relatorio.valido) {
      throw new Error(
        `Currículo curado "${entrada.slug}" não passa no validador de profundidade:\n${relatorio.violacoes.join("\n")}`
      );
    }

    await prisma.curriculumTemplate.upsert({
      where: { slug: entrada.slug },
      update: {
        title: entrada.blueprint.titulo,
        description: entrada.blueprint.descricao,
        origin: "CURADA",
        qualityScore: relatorio.pontuacao,
        blueprint: entrada.blueprint as unknown as Prisma.InputJsonValue,
      },
      create: {
        slug: entrada.slug,
        title: entrada.blueprint.titulo,
        description: entrada.blueprint.descricao,
        origin: "CURADA",
        qualityScore: relatorio.pontuacao,
        blueprint: entrada.blueprint as unknown as Prisma.InputJsonValue,
      },
    });

    console.log(`  ✓ ${entrada.blueprint.titulo} (${entrada.slug}) — pontuação ${relatorio.pontuacao}`);
  }

  console.log(`Semeando ${CATALOGO_CONQUISTAS.length} conquistas...`);

  for (const conquista of CATALOGO_CONQUISTAS) {
    const iconSvg = renderizarIconeConquista(conquista.iconLucide);

    await prisma.achievement.upsert({
      where: { key: conquista.key },
      update: {
        title: conquista.title,
        description: conquista.description,
        iconSvg,
        criteria: conquista.criteria as unknown as Prisma.InputJsonValue,
      },
      create: {
        key: conquista.key,
        title: conquista.title,
        description: conquista.description,
        iconSvg,
        criteria: conquista.criteria as unknown as Prisma.InputJsonValue,
      },
    });

    console.log(`  ✓ ${conquista.title} (${conquista.key})`);
  }

  console.log("Seed concluído.");
}

main()
  .catch((erro) => {
    console.error(erro);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
