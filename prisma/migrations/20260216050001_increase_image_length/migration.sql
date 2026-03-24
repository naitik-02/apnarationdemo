/*
  Warnings:

  - You are about to drop the column `additionalContent` on the `adminnotification` table. All the data in the column will be lost.
  - You are about to drop the column `enabled` on the `adminnotification` table. All the data in the column will be lost.
  - You are about to drop the column `heading` on the `adminnotification` table. All the data in the column will be lost.
  - You are about to drop the column `recipientAddress` on the `adminnotification` table. All the data in the column will be lost.
  - You are about to drop the column `subject` on the `adminnotification` table. All the data in the column will be lost.
  - You are about to alter the column `type` on the `adminnotification` table. The data in that column could be lost. The data in that column will be cast from `Enum(EnumId(0))` to `VarChar(191)`.
  - You are about to drop the column `orderId` on the `cart` table. All the data in the column will be lost.
  - You are about to drop the column `additionalContent` on the `customernotification` table. All the data in the column will be lost.
  - You are about to drop the column `enabled` on the `customernotification` table. All the data in the column will be lost.
  - You are about to drop the column `heading` on the `customernotification` table. All the data in the column will be lost.
  - You are about to drop the column `subject` on the `customernotification` table. All the data in the column will be lost.
  - You are about to alter the column `type` on the `customernotification` table. The data in that column could be lost. The data in that column will be cast from `Enum(EnumId(1))` to `VarChar(191)`.
  - You are about to alter the column `mode` on the `storevisibility` table. The data in that column could be lost. The data in that column will be cast from `Enum(EnumId(2))` to `Enum(EnumId(22))`.
  - Added the required column `data` to the `AdminNotification` table without a default value. This is not possible if the table is not empty.
  - Added the required column `data` to the `CustomerNotification` table without a default value. This is not possible if the table is not empty.
  - Made the column `section1` on table `footercontent` required. This step will fail if there are existing NULL values in that column.
  - Made the column `section2` on table `footercontent` required. This step will fail if there are existing NULL values in that column.
  - Made the column `section3` on table `footercontent` required. This step will fail if there are existing NULL values in that column.
  - Made the column `section4` on table `footercontent` required. This step will fail if there are existing NULL values in that column.

*/
-- DropForeignKey
ALTER TABLE `orderitem` DROP FOREIGN KEY `OrderItem_orderId_fkey`;

-- DropIndex
DROP INDEX `OrderItem_orderId_fkey` ON `orderitem`;

-- AlterTable
ALTER TABLE `adminnotification` DROP COLUMN `additionalContent`,
    DROP COLUMN `enabled`,
    DROP COLUMN `heading`,
    DROP COLUMN `recipientAddress`,
    DROP COLUMN `subject`,
    ADD COLUMN `data` JSON NOT NULL,
    MODIFY `type` VARCHAR(191) NOT NULL;

-- AlterTable
ALTER TABLE `cart` DROP COLUMN `orderId`;

-- AlterTable
ALTER TABLE `customernotification` DROP COLUMN `additionalContent`,
    DROP COLUMN `enabled`,
    DROP COLUMN `heading`,
    DROP COLUMN `subject`,
    ADD COLUMN `data` JSON NOT NULL,
    MODIFY `type` VARCHAR(191) NOT NULL;

-- AlterTable
ALTER TABLE `footercontent` MODIFY `section1` JSON NOT NULL,
    MODIFY `section2` JSON NOT NULL,
    MODIFY `section3` JSON NOT NULL,
    MODIFY `section4` JSON NOT NULL;

-- AlterTable
ALTER TABLE `order` MODIFY `deliveryRating` INTEGER NULL;

-- AlterTable
ALTER TABLE `seller` MODIFY `panCard_Image` TEXT NULL,
    MODIFY `aadhaarCard_Image` TEXT NULL;

-- AlterTable
ALTER TABLE `storevisibility` MODIFY `mode` ENUM('coming_soon', 'live') NOT NULL DEFAULT 'live';

-- AddForeignKey
ALTER TABLE `OrderItem` ADD CONSTRAINT `OrderItem_orderId_fkey` FOREIGN KEY (`orderId`) REFERENCES `Order`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `OrderItem` ADD CONSTRAINT `OrderItem_productId_fkey` FOREIGN KEY (`productId`) REFERENCES `Product`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
