-- AlterTable: anotação pode ficar ligada diretamente a um módulo (aula)
ALTER TABLE "notes" ADD COLUMN     "moduleId" TEXT;

-- AddForeignKey
ALTER TABLE "notes" ADD CONSTRAINT "notes_moduleId_fkey" FOREIGN KEY ("moduleId") REFERENCES "modules"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- Preenche as anotações que já existiam: toda anotação com tópico passa a ter
-- também o módulo e a trilha desse tópico. Sem isso, anotações antigas (criadas
-- antes dos campos moduleId/trackId existirem) não apareceriam nas telas
-- "Anotações da trilha" e "Anotações do módulo".
UPDATE "notes" AS n
SET "moduleId" = m."id", "trackId" = a."trackId"
FROM "topics" AS t, "modules" AS m, "axes" AS a
WHERE n."topicId" = t."id" AND t."moduleId" = m."id" AND m."axisId" = a."id";
