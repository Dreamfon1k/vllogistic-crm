import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function PATCH(req: Request) {
  const body = await req.json();

  const updated = await prisma.shipment.update({
    where: { id: body.id },
    data: {
      status: body.status, // NEW / WORK / DONE
    },
  });

  return NextResponse.json(updated);
}