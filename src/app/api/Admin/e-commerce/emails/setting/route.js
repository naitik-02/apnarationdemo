import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const settings = await prisma.emailGeneralSettings.findUnique({
      where: { id: 1 },
    });

    return NextResponse.json(settings || {});

  } catch (err) {
    console.error("GET EMAIL SETTINGS ERROR:", err);

    return NextResponse.json(
      { error: err.message },
      { status: 500 }
    );
  }
}
