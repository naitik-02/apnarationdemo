import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CheckAuth from "../../../../../../middleware/isAuth.js";
import { logActivity } from "../../../../../utils/logActivity";

export async function DELETE(req) {
  try {
    const token = req.cookies.get("adminToken")?.value;
    const admin = await CheckAuth(token);

    if (!admin) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    if (!admin.permissions?.split(",").includes("manage_product_categories")) {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }

    const body = await req.json();
    const { id } = body;

    if (!id) {
      return NextResponse.json(
        { message: "ID is required" },
        { status: 400 }
      );
    }

    const categoryId = Number(id);
    const category = await prisma.category.findUnique({
      where: { id: categoryId },
    });

    if (!category) {
      return NextResponse.json(
        { message: "Category not found" },
        { status: 404 }
      );
    }

    await prisma.subcategory.deleteMany({
      where: { categoryId },
    });

    await prisma.product.deleteMany({
      where: { categoryId },
    });

    await prisma.category.delete({
      where: { id: categoryId },
    });

    await logActivity(
      admin,
      "DELETE_CATEGORY",
      `delete category: ${categoryId}`
    );

    return NextResponse.json(
      {
        message:
          "Category and related subcategories/products deleted successfully",
        data: category,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Category DELETE error:", error);

    return NextResponse.json(
      { message: error.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}
