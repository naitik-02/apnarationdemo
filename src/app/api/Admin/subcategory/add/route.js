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

    const name = formdata.get("name")?.trim();
    const slug = formdata.get("slug")?.trim();
    const categoryId = Number(formdata.get("category"));
    const description = formdata.get("description") || "";
    const image = formdata.get("image");

    if (!name || !slug || !categoryId) {
      return NextResponse.json(
        { message: "Name, slug and category are required" },
        { status: 400 }
      );
    }

    let imageUrl = "";
    if (image && typeof image === "object") {
      const uploaded = await uploadFile(image);
      imageUrl = uploaded?.url || "";
    }

    const iscategory = await prisma.category.findUnique({
      where: { id: categoryId },
    });

    if (!iscategory) {
      return NextResponse.json(
        { message: "Category id invalid" },
        { status: 400 }
      );
    }

    const isexisting = await prisma.subcategory.findFirst({
      where: {
        slug,
        categoryId,
      },
    });

    if (isexisting) {
      return NextResponse.json(
        { message: "Already Exist" },
        { status: 409 }
      );
    }

    const sub = await prisma.subcategory.create({
      data: {
        name,
        slug,
        image: imageUrl,
        description,
        categoryId,
      },
    });

    await logActivity(
      admin,
      "ADD_PRODUCT_SUBCATEGORY",
      `added product Subcategory: ${name}`
    );

    return NextResponse.json(
      {
        message: "Subcategory added",
        data: sub,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Subcategory POST error:", error);

    return NextResponse.json(
      { message: error.message },
      { status: 500 }
    );
  }
}
