/*
  Warnings:

  - You are about to drop the column `lat` on the `Shipment` table. All the data in the column will be lost.
  - You are about to drop the column `lng` on the `Shipment` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Shipment" DROP COLUMN "lat",
DROP COLUMN "lng";
