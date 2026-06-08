import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  await prisma.warehouse.createMany({
    data: [
      {
        name: "Электросталь",
        city: "Электросталь",
        type: "MOSCOW",
      },
      {
        name: "Белая Дача",
        city: "Белая Дача",
        type: "MOSCOW",
      },
      {
        name: "Краснодар",
        city: "Краснодар",
        type: "REGION",
      },
    ],
    skipDuplicates: true,
  });

  return NextResponse.json({
    success: true,
  });
}