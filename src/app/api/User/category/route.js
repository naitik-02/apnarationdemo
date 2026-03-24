import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req) {
  try {
    const search = req.nextUrl.searchParams.get("q") || "";
    const categories = await prisma.category.findMany({
      where: search
        ? {
            name: {
              contains: search,
            },
          }
        : {},
      select: {
        id: true,
        name: true,
        slug: true,
        image: true,
      },
      orderBy: {
        name: "asc",
      },
    });

    return NextResponse.json(
      {
        message: "Categories fetched successfully",
        categories,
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
