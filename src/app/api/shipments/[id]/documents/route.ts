import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";

export async function POST(
  req: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const body = await req.json();

  const doc = await prisma.shipmentDocument.create({
    data: {
      shipmentId: id,
      type: body.type,
      fileName: body.fileName,
      fileUrl: body.fileUrl,
    },
  });

  return NextResponse.json(doc);
}