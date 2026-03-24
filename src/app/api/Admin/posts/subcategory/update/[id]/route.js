import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CheckAuth from "../../../../../../../../middleware/isAuth";
import { logActivity } from "../../../../../../../utils/logActivity";

export async function PUT(req, { params }) {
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
    const body = await req.json();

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

    // ✅ Slug uniqueness check (if updating slug)
    if (body.slug && body.slug !== existing.slug) {
      const slugTaken = await prisma.blogSubCategory.findUnique({
        where: { slug: body.slug }
      });

      if (slugTaken) {
        return NextResponse.json(
          { message: "Slug already exists" },
          { status: 409 }
        );
      }
    }

    // ✅ Update
    const updated = await prisma.blogSubCategory.update({
      where: { id },
      data: {
        name: body.name ?? existing.name,
        slug: body.slug ?? existing.slug,
        description: body.description ?? existing.description,
        parentCategoryId:
          body.parentCategoryId ?? existing.parentCategoryId
      }
    });

    // ✅ Log
    await logActivity(
      admin,
      "UPDATE_SUBCATEGORY",
      `updated subcategory: ${id}`
    );

    return NextResponse.json({
      message: "Updated",
      data: updated
    });

  } catch (error) {
    return NextResponse.json(
      { message: error.message },
      { status: 500 }
    );
  }
}
