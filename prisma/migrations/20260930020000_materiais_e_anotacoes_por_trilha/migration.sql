-- AlterTable: anotações podem ficar ligadas diretamente à trilha, além (ou em vez) de um tópico
ALTER TABLE "notes" ADD COLUMN     "trackId" TEXT;

-- AlterTable: material passa a poder pertencer à trilha inteira, não só a um módulo específico
ALTER TABLE "materials" ALTER COLUMN "moduleId" DROP NOT NULL;
ALTER TABLE "materials" ADD COLUMN     "trackId" TEXT;

-- AddForeignKey
ALTER TABLE "notes" ADD CONSTRAINT "notes_trackId_fkey" FOREIGN KEY ("trackId") REFERENCES "tracks"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "materials" ADD CONSTRAINT "materials_trackId_fkey" FOREIGN KEY ("trackId") REFERENCES "tracks"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- Garante, a nível de banco, que todo material pertence a exatamente um dos dois (módulo OU trilha) —
-- nunca os dois ao mesmo tempo, nunca nenhum. Não representado no schema.prisma (sem suporte a
-- @@check nesta versão do Prisma usada pelo projeto), mas aplicado direto via SQL.
ALTER TABLE "materials" ADD CONSTRAINT "materials_module_ou_trilha_check"
  CHECK ((("moduleId" IS NOT NULL) AND ("trackId" IS NULL)) OR (("moduleId" IS NULL) AND ("trackId" IS NOT NULL)));
