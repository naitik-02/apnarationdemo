import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const stateId = searchParams.get("stateId");

    const districts = await prisma.district.findMany({
      where: stateId
        ? { stateId: Number(stateId) }
        : {},

      include: {
        state: {
          select: {
            name: true,
          },
        },
      },

      orderBy: {
        name: "asc",
      },
    });

    return NextResponse.json(districts, { status: 200 });

  } catch (err) {
    console.error("GET DISTRICTS ERROR:", err);

    return NextResponse.json(
      { message: "Server error" },
      { status: 500 }
    );
  }
}
