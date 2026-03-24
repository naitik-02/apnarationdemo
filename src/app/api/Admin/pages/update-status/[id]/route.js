import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CheckAuth from "../../../../../../../middleware/isAuth";
import { logActivity } from "../../../../../../utils/logActivity";

export async function PATCH(req, { params }) {
  try {
    // ✅ Auth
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
        const { status } = await req.json();

    if (!["draft", "published", "trash"].includes(status)) {
      return NextResponse.json(
        { message: "Invalid status value" },
        { status: 400 }
      );
    }

    const page = await prisma.page.findUnique({
      where: { id : pageId }
    });

    if (!page) {
      return NextResponse.json(
        { message: "Page not found" },
        { status: 404 }
      );
    }

    const updated = await prisma.page.update({
      where: { id:pageId },
      data: { status }
    });

    // ✅ Log
    await logActivity(
      admin,
      "UPDATE_PAGE_STATUS",
      `changed status of ${updated.title} to ${status}`
    );

    return NextResponse.json(
      {
        message: "Page status updated successfully",
        data: updated
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Page Status PATCH error:", error);

    return NextResponse.json(
      { message: error.message || "Something went wrong" },
      { status: 500 }
    );
  }
}
