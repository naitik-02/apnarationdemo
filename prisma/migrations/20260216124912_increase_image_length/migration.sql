/*
  Warnings:

  - You are about to drop the column `sections` on the `blogpost` table. All the data in the column will be lost.
  - You are about to alter the column `design` on the `blogpost` table. The data in that column could be lost. The data in that column will be cast from `Enum(EnumId(3))` to `Enum(EnumId(21))`.
  - You are about to alter the column `status` on the `blogpost` table. The data in that column could be lost. The data in that column will be cast from `Enum(EnumId(15))` to `Enum(EnumId(22))`.

*/
-- AlterTable
ALTER TABLE `blogpost` DROP COLUMN `sections`,
    MODIFY `design` ENUM('v1', 'v2') NOT NULL DEFAULT 'v1',
    MODIFY `featuredImage` VARCHAR(191) NULL DEFAULT '',
    MODIFY `status` ENUM('draft', 'published', 'trash') NOT NULL DEFAULT 'draft';

-- CreateTable
CREATE TABLE `BlogSection` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `type` VARCHAR(191) NOT NULL,
    `fields` JSON NOT NULL,
    `order` INTEGER NOT NULL DEFAULT 0,
    `blogId` INTEGER NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `BlogSection` ADD CONSTRAINT `BlogSection_blogId_fkey` FOREIGN KEY (`blogId`) REFERENCES `BlogPost`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
