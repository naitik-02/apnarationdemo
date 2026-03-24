import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const subcategories = await prisma.subcategory.findMany({
      include: {
        category: true, 
      },
    });

    return NextResponse.json(
      {
        message: "Subcategories fetched successfully",
        subcategories,
      },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      {
        message: error.message || "Internal Server Error",
      },
      { status: 500 }
    );
  }
}
