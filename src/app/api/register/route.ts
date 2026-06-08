import { NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import bcrypt from "bcryptjs";

export async function POST(req: Request) {
  try {
    const body = await req.json();

    const {
      organizationName,
      email,
      phone,
      password,
    } = body;

    const existingUser = await prisma.user.findUnique({
      where: {
        email,
      },
    });

    if (existingUser) {
      return NextResponse.json(
        { error: "Пользователь уже существует" },
        { status: 400 }
      );
    }

    const hashedPassword = await bcrypt.hash(
      password,
      10
    );

    const user = await prisma.user.create({
      data: {
        firstName: "Клиент",
        lastName: organizationName,
        email,
        phone,
        password: hashedPassword,
        role: "CLIENT",
      },
    });

    await prisma.counterparty.create({
      data: {
        name: organizationName,
        type: "CLIENT",
        email,
        phone,
        userId: user.id,
      },
    });

    return NextResponse.json({
      success: true,
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { error: "Ошибка регистрации" },
      { status: 500 }
    );
  }
}