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

    if (!admin.permissions?.split(",").includes("manage_brands")) {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }

    const formdata = await req.formData();
    const name = formdata.get("name")?.trim();
    const slug = formdata.get("slug")?.trim();
    const description = formdata.get("description") || "";
    const image = formdata.get("image");

    if (!name || !image || !slug) {
      return NextResponse.json(
        { message: "Name, slug and image are required" },
        { status: 400 }
      );
    }

    const isExisting = await prisma.brand.findUnique({
      where: { slug },
    });

    if (isExisting) {
      return NextResponse.json(
        { message: "Brand Already Exists" },
        { status: 409 }
      );
    }

    let imageUrl = "";
    if (image && typeof image === "object") {
      const uploaded = await uploadFile(image);
      imageUrl = uploaded?.url || "";
    }

    const created = await prisma.brand.create({
      data: {
        name,
        slug,
        description,
        image: imageUrl,
      },
    });

    await logActivity(admin, "ADD_BRAND", `add new brand: ${name}`);

    return NextResponse.json(
      {
        message: "Brand Added Successfully",
        data: created,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Brand POST error:", error);

    return NextResponse.json(
      { message: error.message || "Something went wrong" },
      { status: 500 }
    );
  }
}
