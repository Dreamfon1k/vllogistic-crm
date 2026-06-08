import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { auth } from "@/auth";

export async function GET() {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const shipments = await prisma.shipment.findMany({
    where: {
      warehouse: { type: "MOSCOW" },
    },
    include: {
      customer: true,
      warehouse: true,
    },
    orderBy: { createdAt: "asc" },
  });

  const active = shipments.filter((s) => s.status !== "DONE");
  const done = shipments.filter((s) => s.status === "DONE");

  const totalSum = shipments.reduce((a, b) => a + (b.sum || 0), 0);

  const last7Days = Array.from({ length: 7 }).map((_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));

    const key = d.toISOString().slice(0, 10);

    const dayShipments = shipments.filter((s) => {
      return (
        new Date(s.createdAt).toISOString().slice(0, 10) === key
      );
    });

    return {
      date: key,
      count: dayShipments.length,
      sum: dayShipments.reduce((a, b) => a + (b.sum || 0), 0),
    };
  });

  return NextResponse.json({
    total: shipments.length,
    active: active.length,
    done: done.length,
    totalSum,
    last7Days,
    shipments,
  });
}