ALTER TABLE "Item" ADD COLUMN "condition" TEXT NOT NULL DEFAULT '', ADD COLUMN "specifications" TEXT NOT NULL DEFAULT '', ADD COLUMN "generalArea" TEXT NOT NULL DEFAULT '', ADD COLUMN "collectionAddress" TEXT NOT NULL DEFAULT '', ADD COLUMN "availableFrom" TIMESTAMP(3), ADD COLUMN "availableUntil" TIMESTAMP(3), ADD COLUMN "reviewNotes" TEXT, ADD COLUMN "reviewedAt" TIMESTAMP(3), ADD COLUMN "reviewedById" UUID;
CREATE TABLE "ItemImage" ("id" UUID NOT NULL, "itemId" UUID NOT NULL, "kind" TEXT NOT NULL, "contentType" TEXT NOT NULL, "data" BYTEA NOT NULL, "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP, CONSTRAINT "ItemImage_pkey" PRIMARY KEY ("id"));
CREATE INDEX "ItemImage_itemId_kind_idx" ON "ItemImage"("itemId", "kind");
ALTER TABLE "ItemImage" ADD CONSTRAINT "ItemImage_itemId_fkey" FOREIGN KEY ("itemId") REFERENCES "Item"("id") ON DELETE CASCADE ON UPDATE CASCADE;
CREATE INDEX "Item_ownerId_createdAt_idx" ON "Item"("ownerId", "createdAt");
