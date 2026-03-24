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
        { message: "ID required" },
        { status: 400 }
      );
    }

    const subcategoryId = Number(id);

    // check exists
    const existingSubcategory = await prisma.subcategory.findUnique({
      where: { id: subcategoryId },
    });

    if (!existingSubcategory) {
      return NextResponse.json(
        { message: "Subcategory not found" },
        { status: 404 }
      );
    }

    // delete related products
    await prisma.product.deleteMany({
      where: { subcategoryId },
    });

    // delete subcategory
    await prisma.subcategory.delete({
      where: { id: subcategoryId },
    });

    await logActivity(
      admin,
      "DELETE_PRODUCT_SUBCATEGORY",
      `deleted product Subcategory: ${subcategoryId}`
    );

    return NextResponse.json(
      { message: "Subcategory deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Subcategory DELETE error:", error);

    return NextResponse.json(
      { message: error.message || "Something went wrong" },
      { status: 500 }
    );
  }
}
