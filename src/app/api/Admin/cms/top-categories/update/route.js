
import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CheckAuth from "../../../../../../../middleware/isAuth";
import redis from "@/lib/redis";

export async function PUT(req) {
  try {
    const token = req.cookies.get("adminToken")?.value;
    const admin = await CheckAuth(token);

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { categoryIds } = await req.json();

    if (!categoryIds || !Array.isArray(categoryIds)) {
      return NextResponse.json(
        { message: "Category IDs array is required" },
        { status: 400 }
      );
    }

    const ids = categoryIds.map(Number);

    if (ids.length > 0) {
      const existing = await prisma.category.findMany({
        where: { id: { in: ids } },
        select: { id: true },
      });

      if (existing.length !== ids.length) {
        return NextResponse.json(
          { message: "One or more categories not found" },
          { status: 400 }
        );
      }
    }

    // ✅ Get or create single TopCategory row
    let topCategory = await prisma.topCategory.findFirst();

    if (!topCategory) {
      topCategory = await prisma.topCategory.create({
        data: {},
      });
    }

    // ✅ Delete old relations
    await prisma.topCategoryOnCategory.deleteMany({
      where: { topCategoryId: topCategory.id },
    });

    // ✅ Insert new ones
    if (ids.length > 0) {
      await prisma.topCategoryOnCategory.createMany({
        data: ids.map((catId) => ({
          topCategoryId: topCategory.id,
          categoryId: catId,
        })),
        skipDuplicates: true,
      });
    }

    // ✅ Fetch fresh data
    const updated = await prisma.topCategory.findUnique({
      where: { id: topCategory.id },
      include: {
        categories: {
          include: {
            category: {
              select: {
                id: true,
                name: true,
                slug: true,
                image: true,
                parent: true,
              },
            },
          },
        },
      },
    });

    const freshData =
      updated?.categories.map((c) => c.category) || [];

    await redis.set(
      "topCategories",
      JSON.stringify(freshData),
      "EX",
      3600
    );

    return NextResponse.json(
      {
        message: "Top categories updated successfully",
        data: freshData,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("UPDATE TOP CATEGORIES ERROR:", error);

    return NextResponse.json(
      { message: "Server Error" },
      { status: 500 }
    );
  }
}
