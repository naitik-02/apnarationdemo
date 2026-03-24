import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CheckAuth from "../../../../../../../../middleware/isAuth";
import { logActivity } from "../../../../../../../utils/logActivity";

export async function DELETE(req, { params }) {
  try {
    // ✅ Auth
    const token = req.cookies.get("adminToken")?.value;
    const admin = await CheckAuth(token);

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    if (!admin.permissions.includes("manage_post_categories")) {
      return NextResponse.json(
        { error: "Not authorized" },
        { status: 403 }
      );
    }

    const id = Number(params.id);

    // ✅ Check exist
    const existing = await prisma.blogSubCategory.findUnique({
      where: { id }
    });

    if (!existing) {
      return NextResponse.json(
        { message: "Subcategory not found" },
        { status: 404 }
      );
    }

    // ✅ Delete
    await prisma.blogSubCategory.delete({
      where: { id }
    });

    // ✅ Log
    await logActivity(
      admin,
      "DELETE_SUBCATEGORY",
      `deleted subcategory: ${id}`
    );

    return NextResponse.json({
      message: "Deleted"
    });

  } catch (error) {
    return NextResponse.json(
      { message: error.message },
      { status: 500 }
    );
  }
}
