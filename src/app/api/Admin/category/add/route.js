import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import uploadFile from "../../../../../../middleware/upload";
import CheckAuth from "../../../../../../middleware/isAuth";
import { logActivity } from "../../../../../utils/logActivity";

export async function POST(req) {
  try {
    const token = req.cookies.get("adminToken")?.value;
    const admin = await CheckAuth(token);

    if (!admin) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    if (!admin.permissions?.split(",").includes("manage_product_categories")) {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }

    const formdata = await req.formData();

    const rawName = formdata.get("name");
    const slug = formdata.get("slug");
    const image = formdata.get("image");

    const name = rawName?.toString().trim();

    if (!name || !image || !slug) {
      return NextResponse.json(
        { message: "Name, image and slug are required" },
        { status: 400 }
      );
    }

    // check existing slug
    const isExisting = await prisma.category.findUnique({
      where: { slug },
    });

    if (isExisting) {
      return NextResponse.json(
        { message: "Category Already Exists" },
        { status: 409 }
      );
    }

    // upload image
    const uploadedImage = await uploadFile(image);
    const imageUrl = uploadedImage?.url || "";

    const created = await prisma.category.create({
      data: {
        name,
        slug,
        image: imageUrl,
      },
    });

    await logActivity(admin, "ADD_CATEGORY", `add new category: ${name}`);

    return NextResponse.json(
      {
        message: "Category Added Successfully",
        data: created,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Category POST error:", error);

    return NextResponse.json(
      { message: error.message || "Something went wrong" },
      { status: 500 }
    );
  }
}
