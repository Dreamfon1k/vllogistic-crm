import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function GET() {
  const data = await prisma.warehouse.findMany({
    orderBy: {
      city: "asc",
    },
  });

  return NextResponse.json(data);
}

export async function POST(req: Request) {
  const body = await req.json();

  const warehouse = await prisma.warehouse.create({
    data: {
      name: body.name,
      city: body.city,
      type: body.type,
    },
  });

  return NextResponse.json(warehouse);
}

export async function DELETE(req: Request) {
  const { searchParams } = new URL(req.url);

  const id = searchParams.get("id");

  if (!id) {
    return NextResponse.json(
      { error: "No id" },
      { status: 400 }
    );
  }

  await prisma.warehouse.delete({
    where: {
      id,
    },
  });

  return NextResponse.json({
    success: true,
  });
}