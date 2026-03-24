import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import uploadFile from "../../../../../../../middleware/upload";
import CheckAuth from "../../../../../../../middleware/isAuth";
import { logActivity } from "../../../../../../utils/logActivity";

export async function POST(req) {
  try {
    const token = req.cookies.get("adminToken")?.value;
    const admin = await CheckAuth(token);

    if (!admin) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    if (!admin.permissions?.includes("update_cms_hero")) {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }

    const formData = await req.formData();

    const categoryId = Number(formData.get("category"));
    const title = formData.get("title")?.trim();
    const description = formData.get("description")?.trim();
    const discount = formData.get("discount")?.trim() || null;
    const order = parseInt(formData.get("order")) || 0;
    const status = formData.get("status") || "ACTIVE";
    const image = formData.get("backgroundImage");

    if (!categoryId || !title || !description || !image) {
      return NextResponse.json(
        { message: "category, title, description, and image required" },
        { status: 400 }
      );
    }

    // ✅ Upload image
    let bgUrl = "";

    if (image instanceof File) {
      const uploaded = await uploadFile(image);
      bgUrl = uploaded.url;
    }

    // ✅ Prisma create
    const created = await prisma.heroSection.create({
      data: {
        categoryId,
        title,
        description,
        backgroundImage: bgUrl,
        discount,
        order,
        status, // must match enum value
      },
    });

    await logActivity(admin, "CREATE_HERO_SECTION", "create hero section");

    return NextResponse.json(
      { message: "Hero slide created", data: created },
      { status: 201 }
    );

  } catch (error) {
    console.error("HERO CREATE ERROR:", error);
    return NextResponse.json(
      { message: error.message || "Server Error" },
      { status: 500 }
    );
  }
}
