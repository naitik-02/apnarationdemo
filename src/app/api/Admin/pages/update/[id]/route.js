import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CheckAuth from "../../../../../../../middleware/isAuth";
import { logActivity } from "../../../../../../utils/logActivity";

export async function PUT(req, { params }) {
  try {
    const token = req.cookies.get("adminToken")?.value;
    const admin = await CheckAuth(token);

    if (!admin) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    if (!admin.permissions.includes("update_page")) {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }

     const {id} = await params ;
    const pageId = Number(id); 

    const body = await req.json();

    const {
      title,
      slug,
      status,
      design,
      description,
      metaTitle,
      metaDescription,
      metaKeywords
    } = body;

    const existingPage = await prisma.page.findUnique({
      where: { id:pageId }
    });

    if (!existingPage) {
      return NextResponse.json(
        { message: "Page not found" },
        { status: 404 }
      );
    }

    if (slug && slug !== existingPage.slug) {
      const slugTaken = await prisma.page.findUnique({
        where: { slug }
      });

      if (slugTaken) {
        return NextResponse.json(
          { message: "Slug already exists" },
          { status: 409 }
        );
      }
    }

    const updateData = {};
    if (title !== undefined) updateData.title = title;
    if (slug !== undefined) updateData.slug = slug;
    if (status !== undefined) updateData.status = status;
    if (design !== undefined) updateData.design = design;
    if (description !== undefined) updateData.description = description;

    if (metaTitle !== undefined) updateData.metaTitle = metaTitle;
    if (metaDescription !== undefined) updateData.metaDescription = metaDescription;

    if (metaKeywords !== undefined) {
      updateData.metaKeywords = Array.isArray(metaKeywords)
        ? metaKeywords
        : [];
    }

    const updatedPage = await prisma.page.update({
      where: { id :pageId},
      data: updateData
    });

    await logActivity(admin, "UPDATE_PAGE", `updated page: ${updatedPage.title}`);

    return NextResponse.json(
      {
        message: "Page Updated Successfully",
        data: updatedPage
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Page PUT error:", error);

    return NextResponse.json(
      { message: error.message || "Something went wrong" },
      { status: 500 }
    );
  }
}
