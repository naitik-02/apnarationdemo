/*
  Warnings:

  - You are about to drop the column `sections` on the `page` table. All the data in the column will be lost.
  - You are about to alter the column `status` on the `page` table. The data in that column could be lost. The data in that column will be cast from `Enum(EnumId(7))` to `Enum(EnumId(22))`.

*/
-- AlterTable
ALTER TABLE `page` DROP COLUMN `sections`,
    MODIFY `status` ENUM('published', 'draft', 'trash') NOT NULL DEFAULT 'draft';

-- CreateTable
CREATE TABLE `Section` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `type` VARCHAR(191) NOT NULL,
    `fields` JSON NOT NULL,
    `order` INTEGER NOT NULL,
    `pageId` INTEGER NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Section` ADD CONSTRAINT `Section_pageId_fkey` FOREIGN KEY (`pageId`) REFERENCES `Page`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
