import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CheckAuth from "../../../../../../../../middleware/isAuth";
import { logActivity } from "@/utils/logActivity";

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

    const formData = await req.formData();
    const name = formData.get("name");
    const slug = formData.get("slug");
    const description = formData.get("description") || "";

    // ✅ Check exist
    const existing = await prisma.blogCategory.findUnique({
      where: { id }
    });

    if (!existing) {
      return NextResponse.json(
        { message: "Category not found" },
        { status: 404 }
      );
    }

    // ✅ Slug uniqueness check
    if (slug && slug !== existing.slug) {
      const slugTaken = await prisma.blogCategory.findUnique({
        where: { slug }
      });

      if (slugTaken) {
        return NextResponse.json(
          { message: "Slug already exists" },
          { status: 409 }
        );
      }
    }

    // ✅ Update
    const updated = await prisma.blogCategory.update({
      where: { id },
      data: {
        name: name ?? existing.name,
        slug: slug ?? existing.slug,
        description: description ?? existing.description
      }
    });

    // ✅ Log
    await logActivity(
      admin,
      "UPDATE_POST_CATEGORY",
      `update post category ${id}`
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
