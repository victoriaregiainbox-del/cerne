import { PrismaClient, type Prisma } from "@prisma/client";

import { CATALOGO_CURADO } from "../src/lib/curriculum/catalog";
import { validarProfundidadeCurriculo } from "../src/lib/curriculum/validator";

const prisma = new PrismaClient();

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
