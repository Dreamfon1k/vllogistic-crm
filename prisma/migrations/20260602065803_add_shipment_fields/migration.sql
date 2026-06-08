/*
  Warnings:

  - You are about to drop the column `destinationWarehouseId` on the `Shipment` table. All the data in the column will be lost.
  - Added the required column `warehouseId` to the `Shipment` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "Shipment" DROP CONSTRAINT "Shipment_destinationWarehouseId_fkey";

-- AlterTable
CREATE SEQUENCE shipment_number_seq;
ALTER TABLE "Shipment" DROP COLUMN "destinationWarehouseId",
ADD COLUMN     "cargoReadiness" TEXT,
ADD COLUMN     "deliveryType" TEXT NOT NULL DEFAULT 'BOXES',
ADD COLUMN     "isDone" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "needsPalletizing" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "sum" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "warehouseId" TEXT NOT NULL,
ADD COLUMN     "weight" INTEGER NOT NULL DEFAULT 0,
ALTER COLUMN "boxes" SET DEFAULT 0,
ALTER COLUMN "pallets" SET DEFAULT 0,
ALTER COLUMN "number" SET DEFAULT nextval('shipment_number_seq');
ALTER SEQUENCE shipment_number_seq OWNED BY "Shipment"."number";

-- AddForeignKey
ALTER TABLE "Shipment" ADD CONSTRAINT "Shipment_warehouseId_fkey" FOREIGN KEY ("warehouseId") REFERENCES "Warehouse"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
