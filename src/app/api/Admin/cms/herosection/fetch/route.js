import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const sliders = await prisma.heroSection.findMany({
      include: {
        category: true,
      },
      orderBy: {
        order: "asc", 
      },
    });

    return NextResponse.json(
      { data: sliders },
      { status: 200 }
    );

  } catch (error) {
    console.error("FETCH SLIDERS ERROR:", error);

    return NextResponse.json(
      { message: "Server Error" },
      { status: 500 }
    );
  }
}
