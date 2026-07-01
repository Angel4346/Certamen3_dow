/*
  Warnings:

  - Added the required column `fecha` to the `Evento` table without a default value. This is not possible if the table is not empty.
  - Added the required column `lugar` to the `Evento` table without a default value. This is not possible if the table is not empty.
  - Added the required column `titulo` to the `Evento` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE `evento` ADD COLUMN `fecha` DATETIME(3) NOT NULL,
    ADD COLUMN `imagen` VARCHAR(191) NULL,
    ADD COLUMN `lugar` VARCHAR(191) NOT NULL,
    ADD COLUMN `titulo` VARCHAR(191) NOT NULL;
