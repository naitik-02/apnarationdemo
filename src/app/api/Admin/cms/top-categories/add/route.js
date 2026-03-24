// app/api/admin/cms/top-categories/add/route.js

import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CheckAuth from "../../../../../../../middleware/isAuth";

export async function POST(req) {
  try {
    const token = req.cookies.get("adminToken")?.value;
    const admin = await CheckAuth(token);

    if (!admin) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { categoryIds } = await req.json();

    if (!categoryIds || !Array.isArray(categoryIds) || categoryIds.length === 0) {
      return NextResponse.json(
        { message: "Category IDs array is required" },
        { status: 400 }
      );
    }

    // ✅ Ensure numbers
    const ids = categoryIds.map(Number);

    // ✅ Check categories exist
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

    // ✅ Get or create single TopCategory row
    let topCategory = await prisma.topCategory.findFirst();

    if (!topCategory) {
      topCategory = await prisma.topCategory.create({
        data: {},
      });
    }

    const dataToInsert = ids.map((catId) => ({
      topCategoryId: topCategory.id,
      categoryId: catId,
    }));

    await prisma.topCategoryOnCategory.createMany({
      data: dataToInsert,
      skipDuplicates: true, // ⭐ important
    });

    const result = await prisma.topCategory.findUnique({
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
              },
            },
          },
        },
      },
    });

    return NextResponse.json(
      {
        message: "Categories added to top categories successfully",
        data: result,
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("ADD TOP CATEGORIES ERROR:", error);
    return NextResponse.json(
      { message: "Server Error" },
      { status: 500 }
    );
  }
}
