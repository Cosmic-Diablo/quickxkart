-- AlterTable: add per-variant image URL (nullable, additive — safe for existing rows)
ALTER TABLE `productvariant` ADD COLUMN `imageUrl` VARCHAR(500) NULL;
