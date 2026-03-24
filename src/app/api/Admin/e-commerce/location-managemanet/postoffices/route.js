import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const postOffices = await prisma.postOffice.findMany({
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
