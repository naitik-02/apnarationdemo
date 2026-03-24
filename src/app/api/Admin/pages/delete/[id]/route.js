import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CheckAuth from "../../../../../../../middleware/isAuth";
import { logActivity } from "../../../../../../utils/logActivity";

// ✅ DELETE Page
export async function DELETE(req, { params }) {
  try {
    const token = req.cookies.get("adminToken")?.value;
    const admin = await CheckAuth(token);

    if (!admin) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    if (!admin.permissions.includes("manage_pages")) {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }

    const {id} = await params ;
    const pageId = Number(id); 

    if (!id) {
      return NextResponse.json(
        { message: "Invalid page ID" },
        { status: 400 }
      );
    }

    const page = await prisma.page.findUnique({
      where: { id:pageId }
    });

    if (!page) {
      return NextResponse.json(
        { message: "Page not found" },
        { status: 404 }
      );
    }

    await prisma.page.delete({
      where: { id:pageId }
    });

    await logActivity(admin, "DELETE_PAGE", `deleted page: ${page.title}`);

    return NextResponse.json(
      { message: "Page Deleted Successfully" },
      { status: 200 }
    );

  } catch (error) {
    console.error("Page DELETE error:", error);

    return NextResponse.json(
      { message: error.message || "Something went wrong" },
      { status: 500 }
    );
  }
}
