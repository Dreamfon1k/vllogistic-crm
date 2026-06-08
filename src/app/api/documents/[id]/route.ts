import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const doc = await prisma.shipmentDocument.findUnique({
      where: {
        id,
      },
    });

    if (!doc) {
      return NextResponse.json(
        { error: "Документ не найден" },
        { status: 404 }
      );
    }

    await prisma.shipmentDocument.delete({
      where: {
        id,
      },
    });

    return NextResponse.json({
      success: true,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Ошибка удаления" },
      { status: 500 }
    );
  }
}