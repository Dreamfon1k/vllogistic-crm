import { NextResponse } from "next/server";
import { geocode } from "@/lib/geocode";

export async function POST(req: Request) {
  const body = await req.json();

  const result = await geocode(
    body.address,
    process.env.YANDEX_MAPS_API_KEY!
  );

  return NextResponse.json(result);
}



