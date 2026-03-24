import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import uploadFile from "../../../../../../../middleware/upload.js";
import CheckAuth from "../../../../../../../middleware/isAuth.js";
import { logActivity } from "../../../../../../utils/logActivity.js";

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
    const image = formData.get("image");

   
    const iscategory = await prisma.category.findUnique({
      where: { id: numId },
    });

    if (!iscategory) {
      return NextResponse.json(
        { message: "Category not found" },
        { status: 404 }
      );
    }

    if (slug && slug !== iscategory.slug) {
      const duplicate = await prisma.category.findUnique({
        where: { slug },
      });

      if (duplicate && duplicate.id !== numId) {
        return NextResponse.json(
          { message: "Category slug already exists" },
          { status: 409 }
        );
      }
    }

    let imageUrl = iscategory.image;

    if (image && typeof image === "object" && image.name) {
      const uploaded = await uploadFile(image);
      if (uploaded?.url) {
        imageUrl = uploaded.url;
      }
    }

    // update category
    await prisma.category.update({
      where: { id: numId },
      data: {
        ...(name && { name }),
        ...(slug && { slug }),
        ...(imageUrl && { image: imageUrl }),
      },
    });

    await logActivity(admin, "UPDATE_CATEGORY", `update category: ${id}`);

    return NextResponse.json(
      { message: "Updated" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Category PATCH error:", error);

    return NextResponse.json(
      { message: error.message },
      { status: 500 }
    );
  }
}
