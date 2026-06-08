import { prisma } from "@/lib/prisma";
import { NextResponse } from "next/server";
import { auth } from "@/auth";


/* =======================
   GET
======================= */
export async function GET() {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json([], { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: { counterparty: true },
  });

  if (!user) {
    return NextResponse.json([], { status: 401 });
  }

  const isAdmin = user.role === "ADMIN";

  const where: any = isAdmin
    ? {}
    : {
        customerId: user.counterparty?.id || "",
      };

  const shipments = await prisma.shipment.findMany({
    where,
    include: {
      customer: true,
      warehouse: true,
      vehicle: true,
    },
    orderBy: { createdAt: "desc" },
  });

  return NextResponse.json(shipments);
}

/* =======================
   CREATE
======================= */
export async function POST(req: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: { counterparty: true },
  });

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const body = await req.json();

  const warehouse = await prisma.warehouse.findUnique({
    where: { id: body.warehouseId },
  });

  if (!warehouse) {
    return NextResponse.json({ error: "Warehouse not found" }, { status: 404 });
  }

  let customerId: string | null = null;

  if (user.role === "ADMIN") {
    customerId = body.customerId || null;
  } else {
    customerId = user.counterparty?.id ?? null;
  }

  if (!customerId) {
    return NextResponse.json(
      { error: "NO CUSTOMER ID" },
      { status: 400 }
    );
  }

  const last = await prisma.shipment.findFirst({
    orderBy: { number: "desc" },
  });

  const shipment = await prisma.shipment.create({
    data: {
      number: (last?.number || 0) + 1,
      customerId,

      warehouseId: body.warehouseId,
      origin: body.origin,

      loadingDate: new Date(body.loadingDate),
      loadingTime: body.loadingTime,
      unloadingDate: new Date(body.unloadingDate),

      pallets: Number(body.pallets || 0),
      boxes: Number(body.boxes || 0),
      sum: Number(body.sum || 0),

      weight: Number(body.weight || 0),
      cargoReadiness: body.cargoReadiness || null,
      deliveryType: body.deliveryType || "BOXES",
      needsPalletizing: Boolean(body.needsPalletizing),

      comment: body.comment || null,
      status: "NEW",
    },
  });

  return NextResponse.json(shipment);
}



/* =======================
   PATCH
======================= */
export async function PATCH(req: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = await req.json();

  if (body.status && Object.keys(body).length === 2) {
  const updated = await prisma.shipment.update({
    where: {
      id: body.id,
    },
    data: {
      status: body.status,
      isDone: body.status === "DONE",
    },
  });

  return NextResponse.json(updated);
}

  const shipment = await prisma.shipment.findUnique({
    where: { id: body.id },
  });

  if (!shipment) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  // ❗ ТОЛЬКО ADMIN может менять статус
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
  });

  if (user?.role !== "ADMIN") {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const updated = await prisma.shipment.update({
  where: {
    id: body.id,
  },
  data: {
    customerId: body.customerId,
    warehouseId: body.warehouseId,

    origin: body.origin,

    loadingDate: new Date(body.loadingDate),
    unloadingDate: new Date(body.unloadingDate),

    loadingTime: body.loadingTime,

    pallets: Number(body.pallets || 0),
    boxes: Number(body.boxes || 0),

    weight: Number(body.weight || 0),
    sum: Number(body.sum || 0),

    cargoReadiness: body.cargoReadiness,
    deliveryType: body.deliveryType,

    needsPalletizing:
      body.needsPalletizing,

    comment: body.comment,

    status: body.status,

    isDone:
      body.status === "DONE",
  },
});

  return NextResponse.json(updated);
}

/* =======================
   DELETE
======================= */
export async function DELETE(req: Request) {
  const session = await auth();

  if (!session?.user?.id) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    include: { counterparty: true },
  });

  if (!user) {
    return NextResponse.json({ error: "User not found" }, { status: 404 });
  }

  const { searchParams } = new URL(req.url);
  const id = searchParams.get("id");

  const shipment = await prisma.shipment.findUnique({
    where: { id: id! },
  });

  if (!shipment) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  if (user.role !== "ADMIN") {
    if (shipment.customerId !== user.counterparty?.id) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }
  }

  await prisma.shipment.delete({
    where: { id: id! },
  });

  return NextResponse.json({ ok: true });
}