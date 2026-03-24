/*
  Warnings:

  - You are about to drop the column `allowBackorders` on the `productsettings` table. All the data in the column will be lost.
  - You are about to drop the column `dimensionUnit` on the `productsettings` table. All the data in the column will be lost.
  - You are about to drop the column `enableProductReviews` on the `productsettings` table. All the data in the column will be lost.
  - You are about to drop the column `enableStarRating` on the `productsettings` table. All the data in the column will be lost.
  - You are about to drop the column `enableStockManagement` on the `productsettings` table. All the data in the column will be lost.
  - You are about to drop the column `holdStockMinutes` on the `productsettings` table. All the data in the column will be lost.
  - You are about to drop the column `lowStockThreshold` on the `productsettings` table. All the data in the column will be lost.
  - You are about to drop the column `notifyLowStock` on the `productsettings` table. All the data in the column will be lost.
  - You are about to drop the column `outOfStockThreshold` on the `productsettings` table. All the data in the column will be lost.
  - You are about to drop the column `requireStarRating` on the `productsettings` table. All the data in the column will be lost.
  - You are about to drop the column `reviewsOnlyByVerifiedOwners` on the `productsettings` table. All the data in the column will be lost.
  - You are about to drop the column `showVerifiedOwnerLabel` on the `productsettings` table. All the data in the column will be lost.
  - You are about to drop the column `weightUnit` on the `productsettings` table. All the data in the column will be lost.
  - Added the required column `inventory` to the `ProductSettings` table without a default value. This is not possible if the table is not empty.
  - Added the required column `measurementUnits` to the `ProductSettings` table without a default value. This is not possible if the table is not empty.
  - Added the required column `ratings` to the `ProductSettings` table without a default value. This is not possible if the table is not empty.
  - Added the required column `reviews` to the `ProductSettings` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `productsettings` DROP COLUMN `allowBackorders`,
    DROP COLUMN `dimensionUnit`,
    DROP COLUMN `enableProductReviews`,
    DROP COLUMN `enableStarRating`,
    DROP COLUMN `enableStockManagement`,
    DROP COLUMN `holdStockMinutes`,
    DROP COLUMN `lowStockThreshold`,
    DROP COLUMN `notifyLowStock`,
    DROP COLUMN `outOfStockThreshold`,
    DROP COLUMN `requireStarRating`,
    DROP COLUMN `reviewsOnlyByVerifiedOwners`,
    DROP COLUMN `showVerifiedOwnerLabel`,
    DROP COLUMN `weightUnit`,
    ADD COLUMN `inventory` JSON NOT NULL,
    ADD COLUMN `measurementUnits` JSON NOT NULL,
    ADD COLUMN `ratings` JSON NOT NULL,
    ADD COLUMN `reviews` JSON NOT NULL;

-- CreateTable
CREATE TABLE `PaymentSettings` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `cod` JSON NOT NULL,
    `check` JSON NOT NULL,
    `bankTransfer` JSON NOT NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
