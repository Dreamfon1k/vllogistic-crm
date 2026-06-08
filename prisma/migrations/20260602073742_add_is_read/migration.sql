/*
  Warnings:

  - You are about to drop the column `readAt` on the `Shipment` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Shipment" DROP COLUMN "readAt",
ADD COLUMN     "isRead" BOOLEAN NOT NULL DEFAULT false;
