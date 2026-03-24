import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CheckAuth from "../../../../../../../middleware/isAuth";

export async function DELETE(req) {
  try {
    // ✅ Auth check
    const token = req.cookies.get("adminToken")?.value;
    const admin = await CheckAuth(token);

    if (!admin) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    if (!admin.permissions.includes("update_page")) {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }

    const { pageId, sectionId } = await req.json();

    if (!pageId || !sectionId) {
      return NextResponse.json(
        { message: "pageId and sectionId are required" },
        { status: 400 }
      );
    }

    const pId = Number(pageId);
    const sId = Number(sectionId);

    // ✅ Ensure section belongs to page
    const section = await prisma.section.findFirst({
      where: {
        id: sId,
        pageId: pId
      }
    });

    if (!section) {
      return NextResponse.json(
        { message: "Section not found" },
        { status: 404 }
      );
    }

    // ✅ Delete section
    await prisma.section.delete({
      where: { id: sId }
    });

    // ✅ Return updated page (frontend compatibility)
    const updatedPage = await prisma.page.findUnique({
      where: { id: pId },
      include: { sections: true }
    });

    return NextResponse.json(
      {
        message: "Section deleted successfully",
        data: updatedPage
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Delete section error:", error);

    return NextResponse.json(
      { message: error.message || "Something went wrong" },
      { status: 500 }
    );
  }
}
