import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";

export async function GET() {
  const exists = await prisma.user.findUnique({
    where: {
      email: "admin@vllogistic.ru",
    },
  });

  if (exists) {
    return NextResponse.json({
      message: "Администратор уже существует",
    });
  }

  const password = await bcrypt.hash(
    "admin123",
    10
  );

  const user = await prisma.user.create({
    data: {
      firstName: "Admin",
      lastName: "VL",
      email: "admin@vllogistic.ru",
      password,
      role: "ADMIN",
    },
  });

  return NextResponse.json(user);
}