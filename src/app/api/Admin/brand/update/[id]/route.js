import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import uploadFile from "../../../../../../../middleware/upload";
import CheckAuth from "../../../../../../../middleware/isAuth";
import { logActivity } from "../../../../../../utils/logActivity";

export async function PUT(req, { params }) {
  try {
    const token = req.cookies.get("adminToken")?.value;
    const admin = await CheckAuth(token);

    if (!admin) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    if (!admin.permissions?.split(",").includes("manage_brands")) {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }

   const {id} = await params
    const numId = Number(id)
    const formdata = await req.formData();

    const name = formdata.get("name")?.trim();
    const slug = formdata.get("slug")?.trim();
    const description = formdata.get("description") || "";
    const image = formdata.get("image");

    if (!name) {
      return NextResponse.json(
        { message: "Name is required" },
        { status: 400 }
      );
    }

    const existing = await prisma.brand.findUnique({
      where: { id:numId},
    });

    if (!existing) {
      return NextResponse.json(
        { message: "Brand not found" },
        { status: 404 }
      );
    }

    let imageUrl = existing.image;

    if (image && typeof image === "object" && image.name) {
      const uploaded = await uploadFile(image);
      imageUrl = uploaded?.url || imageUrl;
    }

    const updated = await prisma.brand.update({
      where: { id:numId },
      data: {
        name,
        ...(slug && { slug }),
        description,
        image: imageUrl,
      },
    });

    await logActivity(admin, "UPDATE_BRAND", `update brand: ${name}`);

    return NextResponse.json(
      {
        message: "Brand Updated Successfully",
        data: updated,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Brand PUT error:", error);

    if (error.code === "P2002") {
      return NextResponse.json(
        { message: "Slug already exists" },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { message: error.message || "Something went wrong" },
      { status: 500 }
    );
  }
}
