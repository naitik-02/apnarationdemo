import { NextResponse } from "next/server";
import prisma from "../../../../lib/prisma.js";

export async function GET() {
  try {
    const settings = await prisma.mediaSetting.findFirst();

    return NextResponse.json(settings || {});
  } catch (error) {
    console.error("MediaSetting GET error:", error);

    return NextResponse.json(
      { message: "Server error" },
      { status: 500 }
    );
  }
}
