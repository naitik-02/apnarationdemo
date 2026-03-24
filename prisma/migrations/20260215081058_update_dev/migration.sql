/*
  Warnings:

  - You are about to alter the column `status` on the `herosection` table. The data in that column could be lost. The data in that column will be cast from `Enum(EnumId(14))` to `Enum(EnumId(21))`.

*/
-- AlterTable
ALTER TABLE `herosection` MODIFY `status` ENUM('active', 'inactive') NOT NULL DEFAULT 'active';
