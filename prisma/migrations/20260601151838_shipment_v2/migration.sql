/*
  Warnings:

  - You are about to drop the column `amount` on the `Shipment` table. All the data in the column will be lost.
  - You are about to drop the column `warehouseId` on the `Shipment` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[number]` on the table `Shipment` will be added. If there are existing duplicate values, this will fail.
  - Added the required column `boxes` to the `Shipment` table without a default value. This is not possible if the table is not empty.
  - Added the required column `destinationWarehouseId` to the `Shipment` table without a default value. This is not possible if the table is not empty.
  - Added the required column `loadingDate` to the `Shipment` table without a default value. This is not possible if the table is not empty.
  - Added the required column `loadingTime` to the `Shipment` table without a default value. This is not possible if the table is not empty.
  - Added the required column `origin` to the `Shipment` table without a default value. This is not possible if the table is not empty.
  - Added the required column `pallets` to the `Shipment` table without a default value. This is not possible if the table is not empty.
  - Added the required column `unloadingDate` to the `Shipment` table without a default value. This is not possible if the table is not empty.
  - Changed the type of `number` on the `Shipment` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- DropForeignKey
ALTER TABLE "Shipment" DROP CONSTRAINT "Shipment_warehouseId_fkey";

-- AlterTable
ALTER TABLE "Shipment" DROP COLUMN "amount",
DROP COLUMN "warehouseId",
ADD COLUMN     "boxes" INTEGER NOT NULL,
ADD COLUMN     "destinationWarehouseId" TEXT NOT NULL,
ADD COLUMN     "loadingDate" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "loadingTime" TEXT NOT NULL,
ADD COLUMN     "origin" TEXT NOT NULL,
ADD COLUMN     "pallets" INTEGER NOT NULL,
ADD COLUMN     "unloadingDate" TIMESTAMP(3) NOT NULL,
DROP COLUMN "number",
ADD COLUMN     "number" INTEGER NOT NULL,
ALTER COLUMN "status" SET DEFAULT 'Новая';

-- CreateIndex
CREATE UNIQUE INDEX "Shipment_number_key" ON "Shipment"("number");

-- AddForeignKey
ALTER TABLE "Shipment" ADD CONSTRAINT "Shipment_destinationWarehouseId_fkey" FOREIGN KEY ("destinationWarehouseId") REFERENCES "Warehouse"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
