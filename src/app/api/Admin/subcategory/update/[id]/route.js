import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import uploadFile from "../../../../../../../middleware/upload";
import CheckAuth from "../../../../../../../middleware/isAuth";
import { logActivity } from "../../../../../../utils/logActivity";

export async function PATCH(req, { params }) {
  try {
    const token = req.cookies.get("adminToken")?.value;
    const admin = await CheckAuth(token);

    if (!admin) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    if (!admin.permissions?.split(",").includes("manage_product_categories")) {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }

    const {id} = await params
    const numId = Number(id)
    const formData = await req.formData();

    const name = formData.get("name")?.trim();
    const slug = formData.get("slug")?.trim();
    const description = formData.get("description");
    const image = formData.get("image");

    const isSubcategory = await prisma.subcategory.findUnique({
      where: {id: numId },
    });

    if (!isSubcategory) {
      return NextResponse.json(
        { message: "Subcategory not found" },
        { status: 404 }
      );
    }

    if (slug && slug !== isSubcategory.slug) {
      const duplicate = await prisma.subcategory.findUnique({
        where: { slug },
      });

      if (duplicate && duplicate.id !== numId) {
        return NextResponse.json(
          { message: "Subcategory slug already exists" },
          { status: 409 }
        );
      }
    }

    let imageUrl = isSubcategory.image;

    if (image && typeof image === "object" && image.name) {
      const uploaded = await uploadFile(image);
      if (uploaded?.url) {
        imageUrl = uploaded.url;
      }
    }

    await prisma.subcategory.update({
      where: { id: numId },
      data: {
        ...(name && { name }),
        ...(slug && { slug }),
        ...(description && { description }),
        ...(imageUrl && { image: imageUrl }),
      },
    });

    await logActivity(
      admin,
      "UPDATE_PRODUCT_SUBCATEGORY",
      `updated product Subcategory: ${numId}`
    );

    return NextResponse.json(
      { message: "updated" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Subcategory PATCH error:", error);

    if (error.code === "P2002") {
      return NextResponse.json(
        { message: "Slug already exists" },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { message: error.message },
      { status: 500 }
    );
  }
}
