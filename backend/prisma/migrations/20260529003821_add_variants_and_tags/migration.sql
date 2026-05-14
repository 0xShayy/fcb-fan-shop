/*
  Warnings:

  - You are about to drop the column `createdAt` on the `Tag` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "ProductVariant_productId_size_key";

-- AlterTable
ALTER TABLE "Tag" DROP COLUMN "createdAt";
