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
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    if (!admin.permissions.includes("manage_post_categories")) {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }

    const formData = await req.formData();

    const name = formData.get("name");
    const slug = formData.get("slug");
    const description = formData.get("description") || "";

    // ✅ Validation
    if (!name || !slug) {
      return NextResponse.json(
        { message: "Name and slug required" },
        { status: 400 }
      );
    }

    // ✅ Slug check
    const existing = await prisma.blogCategory.findUnique({
      where: { slug }
    });

    if (existing) {
      return NextResponse.json(
        { message: "Category already exists" },
        { status: 409 }
      );
    }

    // ✅ Create
    const created = await prisma.blogCategory.create({
      data: {
        name,
        slug,
        description
      }
    });

    await logActivity(
      admin,
      "ADD_POST_CATEGORY",
      `added post category ${name}`
    );

    return NextResponse.json(
      {
        message: "Category created",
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
