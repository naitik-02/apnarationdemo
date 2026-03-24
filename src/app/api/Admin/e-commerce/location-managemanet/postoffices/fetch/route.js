import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const districtId = searchParams.get("districtId");

    const postOffices = await prisma.postOffice.findMany({
      where: districtId
        ? { districtId: Number(districtId) }
        : {},

      include: {
        district: {
          select: {
            name: true,
          },
        },
      },

      orderBy: {
        name: "asc",
      },
    });

    return NextResponse.json(postOffices, { status: 200 });

  } catch (err) {
    console.error("GET POST OFFICES ERROR:", err);

    return NextResponse.json(
      { message: "Server error" },
      { status: 500 }
    );
  }
}
