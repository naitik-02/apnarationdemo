/*
  Warnings:

  - You are about to drop the column `largeMaxHeight` on the `mediasetting` table. All the data in the column will be lost.
  - You are about to drop the column `largeMaxWidth` on the `mediasetting` table. All the data in the column will be lost.
  - You are about to drop the column `mediumMaxHeight` on the `mediasetting` table. All the data in the column will be lost.
  - You are about to drop the column `mediumMaxWidth` on the `mediasetting` table. All the data in the column will be lost.
  - You are about to drop the column `thumbnailCrop` on the `mediasetting` table. All the data in the column will be lost.
  - You are about to drop the column `thumbnailHeight` on the `mediasetting` table. All the data in the column will be lost.
  - You are about to drop the column `thumbnailWidth` on the `mediasetting` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE `mediasetting` DROP COLUMN `largeMaxHeight`,
    DROP COLUMN `largeMaxWidth`,
    DROP COLUMN `mediumMaxHeight`,
    DROP COLUMN `mediumMaxWidth`,
    DROP COLUMN `thumbnailCrop`,
    DROP COLUMN `thumbnailHeight`,
    DROP COLUMN `thumbnailWidth`,
    ADD COLUMN `large_maxHeight` INTEGER NOT NULL DEFAULT 1024,
    ADD COLUMN `large_maxWidth` INTEGER NOT NULL DEFAULT 1024,
    ADD COLUMN `medium_maxHeight` INTEGER NOT NULL DEFAULT 300,
    ADD COLUMN `medium_maxWidth` INTEGER NOT NULL DEFAULT 300,
    ADD COLUMN `thumbnail_crop` BOOLEAN NOT NULL DEFAULT true,
    ADD COLUMN `thumbnail_height` INTEGER NOT NULL DEFAULT 150,
    ADD COLUMN `thumbnail_width` INTEGER NOT NULL DEFAULT 150;

-- CreateTable
CREATE TABLE `StoreSettings` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `addressLine1` VARCHAR(191) NULL,
    `city` VARCHAR(191) NULL,
    `postcode` VARCHAR(191) NULL,
    `country` VARCHAR(191) NULL,
    `state` VARCHAR(191) NULL,
    `sellingCountries` JSON NULL,
    `shippingEnabled` BOOLEAN NOT NULL DEFAULT true,
    `currency` VARCHAR(191) NOT NULL DEFAULT 'INR',
    `currencyPosition` VARCHAR(191) NOT NULL DEFAULT 'left',
    `numberOfDecimals` INTEGER NOT NULL DEFAULT 2,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
