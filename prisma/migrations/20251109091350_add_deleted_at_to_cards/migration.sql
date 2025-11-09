-- AlterTable
ALTER TABLE "cards" ADD COLUMN "deletedAt" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "cards_deletedAt_idx" ON "cards"("deletedAt");
