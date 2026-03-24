import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);
    const postOfficeId = searchParams.get("postOfficeId");

    const pincodes = await prisma.pincode.findMany({
      where: postOfficeId
        ? { postOfficeId: Number(postOfficeId) }
        : {},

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
