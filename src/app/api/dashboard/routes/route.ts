import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { geocode } from "@/lib/geocode";

export async function GET() {
  const shipments = await prisma.shipment.findMany({
    where: {
      status: "NEW",
      warehouse: {
        type: "MOSCOW",
      },
    },

    include: {
      customer: true,
      warehouse: true,
    },
  });

  const result = await Promise.all(
    shipments.map(async (s) => {
      const originCoords = await geocode(
          s.origin,
          process.env.YANDEX_MAPS_API_KEY!
        );


      return {
        id: s.id,

        customer: s.customer?.name,

        origin: s.origin,
        destination: s.warehouse.city,

        pallets: s.pallets,
        boxes: s.boxes,

        startLat: originCoords?.lat,
        startLng: originCoords?.lng,

        endLat: s.warehouse.latitude,
        endLng: s.warehouse.longitude,
      };
    })
  );

  return NextResponse.json(result);
}