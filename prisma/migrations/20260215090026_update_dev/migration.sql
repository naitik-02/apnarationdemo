/*
  Warnings:

  - You are about to drop the column `store_status` on the `setting` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE `setting` DROP COLUMN `store_status`,
    ADD COLUMN `storeStatus` ENUM('open', 'close') NOT NULL DEFAULT 'open';
