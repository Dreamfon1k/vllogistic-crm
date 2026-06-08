import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  const users = await prisma.user.count();
  const clients = await prisma.counterparty.count();
  const shipments = await prisma.shipment.count();

  return NextResponse.json({
    users,
    clients,
    shipments,
  });
}