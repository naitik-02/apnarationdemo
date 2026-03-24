import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CheckAuth from "../../../../../../../middleware/isAuth";
import { logActivity } from "../../../../../../utils/logActivity";

export async function POST(req) {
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

    const formData = await req.formData();

    const name = formData.get("name");
    const slug = formData.get("slug");
    const description = formData.get("description") || "";
    const parentCategoryId = Number(formData.get("parentCategory"));

    // ✅ Validation
    if (!name || !slug || !parentCategoryId) {
      return NextResponse.json(
        { message: "Name, slug, parentCategory required" },
        { status: 400 }
      );
    }

    // ✅ Slug check
    const existing = await prisma.blogSubCategory.findUnique({
      where: { slug }
    });

    if (existing) {
      return NextResponse.json(
        { message: "Subcategory already exists" },
        { status: 409 }
      );
    }

    // ✅ Check parent category exists
    const parent = await prisma.blogCategory.findUnique({
      where: { id: parentCategoryId }
    });

    if (!parent) {
      return NextResponse.json(
        { message: "Parent category not found" },
        { status: 404 }
      );
    }

    // ✅ Create
    const created = await prisma.blogSubCategory.create({
      data: {
        name,
        slug,
        description,
        parentCategoryId
      }
    });

    await logActivity(
      admin,
      "SUBCATEGORY_ADDED",
      `subcategory added: ${name}`
    );

    return NextResponse.json(
      {
        message: "Subcategory created",
        data: created
      },
      { status: 201 }
    );

  } catch (error) {
    return NextResponse.json(
      { message: error.message },
      { status: 500 }
    );
  }
}
