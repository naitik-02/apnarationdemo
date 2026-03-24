/*
  Warnings:

  - A unique constraint covering the columns `[slug]` on the table `Seller` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX `Seller_slug_key` ON `Seller`(`slug`);
