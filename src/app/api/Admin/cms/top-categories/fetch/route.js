// app/api/admin/cms/top-categories/fetch/route.js

import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const topCategory = await prisma.topCategory.findFirst({
      include: {
        categories: {
          include: {
            category: {
              select: {
                id: true,
                name: true,
                slug: true,
                image: true,
              },
            },
          },
        },
      },
    });

    // ✅ extract categories only
    const data =
      topCategory?.categories.map((c) => c.category) || [];

    return NextResponse.json(
      {
        data,
        message: "Top categories fetched successfully",
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("FETCH TOP CATEGORIES ERROR:", error);

    return NextResponse.json(
      { message: "Server Error" },
      { status: 500 }
    );
  }
}
