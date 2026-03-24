// app/api/admin/cms/top-categories/delete/[id]/route.js

import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CheckAuth from "../../../../../../../../middleware/isAuth";

export async function DELETE(req, { params }) {
  try {
    const token = req.cookies.get("adminToken")?.value;
    const admin = await CheckAuth(token);

    if (!admin) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const {id} = await params
    const categoryId = Number(id);

    if (!categoryId) {
      return NextResponse.json(
        { message: "Category ID is required" },
        { status: 400 }
      );
    }

    // ✅ find top category row
    const topCategory = await prisma.topCategory.findFirst();

    if (!topCategory) {
      return NextResponse.json(
        { message: "No top categories found" },
        { status: 404 }
      );
    }

    // ✅ delete relation
    await prisma.topCategoryOnCategory.deleteMany({
      where: {
        topCategoryId: topCategory.id,
        categoryId,
      },
    });

    // ✅ return fresh data
    const updated = await prisma.topCategory.findUnique({
      where: { id: topCategory.id },
      include: {
        categories: {
          include: {
            category: true,
          },
        },
      },
    });

    return NextResponse.json(
      {
        message: "Category removed from top categories successfully",
        data: updated?.categories || [],
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("DELETE TOP CATEGORY ERROR:", error);

    return NextResponse.json(
      { message: "Server Error" },
      { status: 500 }
    );
  }
}
