import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CheckAuth from "../../../../../../middleware/isAuth";

export async function GET(req) {
  try {
    const token = req.cookies.get("adminToken")?.value;
    const admin = await CheckAuth(token);

    if (!admin) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    if (!admin.permissions.includes("view_pages")) {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }

    const pages = await prisma.page.findMany({
      orderBy: { createdAt: "desc" }
    });

    return NextResponse.json(
      {
        message: "Pages fetched successfully",
        data: pages,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Page GET error:", error);

    return NextResponse.json(
      { message: error.message || "Something went wrong" },
      { status: 500 }
    );
  }
}
