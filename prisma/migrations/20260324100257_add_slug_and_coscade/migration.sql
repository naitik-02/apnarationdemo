-- DropForeignKey
ALTER TABLE `sellerproduct` DROP FOREIGN KEY `SellerProduct_sellerId_fkey`;

-- AlterTable
ALTER TABLE `seller` ADD COLUMN `slug` VARCHAR(191) NULL;

-- AddForeignKey
ALTER TABLE `SellerProduct` ADD CONSTRAINT `SellerProduct_sellerId_fkey` FOREIGN KEY (`sellerId`) REFERENCES `Seller`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;
