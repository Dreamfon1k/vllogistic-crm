import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";



export async function GET(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const client = await prisma.counterparty.findUnique({
      where: {
        id,
      },
      include: {
        shipments: {
          include: {
            warehouse: true,
          },
          orderBy: {
            createdAt: "desc",
          },
        },
      },
    });

    return NextResponse.json(client);
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      {
        error: "Ошибка сервера",
      },
      {
        status: 500,
      }
    );
  }
}

  export async function DELETE(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const client = await prisma.counterparty.findUnique({
      where: {
        id,
      },
      include: {
        shipments: true,
      },
    });

    if (!client) {
      return NextResponse.json(
        { error: "Клиент не найден" },
        { status: 404 }
      );
    }

    if (client.shipments.length > 0) {
      return NextResponse.json(
        {
          error: "Нельзя удалить клиента, у которого есть заявки",
        },
        { status: 400 }
      );
    }

    await prisma.counterparty.delete({
      where: {
        id,
      },
    });

    return NextResponse.json({
      success: true,
    });
  } catch (error) {
    console.error("DELETE CLIENT ERROR:", error);

    return NextResponse.json(
      {
        error: "Ошибка удаления",
      },
      {
        status: 500,
      }
    );
  }
}