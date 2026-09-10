-- AddForeignKey
ALTER TABLE "decks" ADD CONSTRAINT "decks_moduleId_fkey" FOREIGN KEY ("moduleId") REFERENCES "modules"("id") ON DELETE SET NULL ON UPDATE CASCADE;
