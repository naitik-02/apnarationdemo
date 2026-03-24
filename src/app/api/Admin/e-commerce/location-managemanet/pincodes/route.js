import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const pincodes = await prisma.pincode.findMany({
      include: {
        postOffice: {
          select: {
            name: true,
          },
        },
      },

      orderBy: {
        code: "asc",
      },
    });

    return NextResponse.json(pincodes, { status: 200 });

  } catch (err) {
    console.error("GET PINCODES ERROR:", err);

    return NextResponse.json(
      { message: "Server error" },
      { status: 500 }
    );
  }
}
