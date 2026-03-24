import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const countryId = searchParams.get("countryId");

    const states = await prisma.state.findMany({
      where: countryId
        ? { countryId: Number(countryId) }
        : {},

      include: {
        country: {
          select: {
            name: true,
          },
        },
      },

      orderBy: {
        name: "asc",
      },
    });

    return NextResponse.json(states, { status: 200 });

  } catch (err) {
    console.error("GET STATES ERROR:", err);

    return NextResponse.json(
      { message: "Server error" },
      { status: 500 }
    );
  }
}
