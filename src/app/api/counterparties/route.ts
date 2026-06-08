import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  const clients = await prisma.counterparty.findMany({
    include: {
      shipments: true,
    },
    orderBy: {
      createdAt: "desc",
    },
  });

  const result = clients.map((client) => ({
    ...client,

    shipmentsCount: client.shipments.length,

    totalSum: client.shipments.reduce(
      (sum, s) => sum + (s.sum || 0),
      0
    ),

    lastShipment:
      client.shipments.length > 0
        ? client.shipments.sort(
            (a, b) =>
              new Date(b.createdAt).getTime() -
              new Date(a.createdAt).getTime()
          )[0]
        : null,
  }));

  return Response.json(result);
}

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const client = await prisma.counterparty.create({
      data: {
        name: body.name,
        phone: body.phone,
        email: body.email,
        type: "customer",
      },
    });

    return NextResponse.json(client);
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Ошибка создания клиента" },
      { status: 500 }
    );
  }
}