import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CheckAuth from "../../../../../../middleware/isAuth";
import { logActivity } from "../../../../../utils/logActivity";

export async function POST(req) {
  try {
    const token = req.cookies.get("adminToken")?.value;
    const admin = await CheckAuth(token);

    if (!admin) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    if (!admin.permissions.includes("add_page")) {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }

    const body = await req.json();

    const {
      title,
      slug,
      design,
      metaTitle,
      metaDescription,
      metaKeywords,
      status,
    } = body;

    if (!title || !slug) {
      return NextResponse.json(
        { message: "Title and slug are required" },
        { status: 400 }
      );
    }

    const isExisting = await prisma.page.findUnique({
      where: { slug }
    });

    if (isExisting) {
      return NextResponse.json(
        { message: "Page with this slug already exists" },
        { status: 409 }
      );
    }

    const created = await prisma.page.create({
      data: {
        title,
        slug,
        design: design || null,
        status: status || "draft",

        metaTitle: metaTitle || "",
        metaDescription: metaDescription || "",
        metaKeywords: Array.isArray(metaKeywords) ? metaKeywords : [],

      
      }
    });

    await logActivity(admin, "ADD_PAGE", `added new page: ${title}`);

    return NextResponse.json(
      {
        message: "Page Created Successfully",
        data: created
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("Page POST error:", error);

    return NextResponse.json(
      { message: error.message || "Something went wrong" },
      { status: 500 }
    );
  }
}
