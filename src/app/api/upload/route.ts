import { writeFile } from "fs/promises";
import { NextResponse } from "next/server";
import path from "path";

export async function POST(req: Request) {
  const data = await req.formData();

  const file = data.get("file") as File;

  if (!file) {
    return NextResponse.json(
      { error: "Файл не найден" },
      { status: 400 }
    );
  }

  const bytes = await file.arrayBuffer();
  const buffer = Buffer.from(bytes);

  const fileName =
    Date.now() + "_" + file.name;

  const filePath = path.join(
    process.cwd(),
    "public",
    "uploads",
    fileName
  );

  await writeFile(filePath, buffer);

  return NextResponse.json({
    fileName,
    fileUrl: `/uploads/${fileName}`,
  });
}