import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const subcategories = await prisma.blogSubCategory.findMany({
      include: {
        parentCategory: true
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    return NextResponse.json({
      data: subcategories
    });

  } catch (error) {
    return NextResponse.json(
      { message: error.message },
      { status: 500 }
    );
  }
}
