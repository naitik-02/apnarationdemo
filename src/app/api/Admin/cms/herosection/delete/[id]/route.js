import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CheckAuth from "../../../../../../../../middleware/isAuth";
import { logActivity } from "../../../../../../../utils/logActivity";

export async function DELETE(req, { params }) {
  try {
   

    const token = req.cookies.get("adminToken")?.value;
    const admin = await CheckAuth(token);

    if (!admin) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    if (!admin.permissions?.includes("update_cms_hero")) {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }

     const { id } = await params; 
    const heroId = Number(id);

    const deleted = await prisma.heroSection.delete({
      where: { id: heroId },
    });

    await logActivity(admin, "DELETE_HERO_SECTION", "Deleted hero section");

    return NextResponse.json(
      { message: "Slide deleted", data: deleted },
      { status: 200 }
    );

  } catch (error) {
    console.error("DELETE SLIDER ERROR:", error);

    // ✅ Handle not found error
    if (error.code === "P2025") {
      return NextResponse.json(
        { message: "Slide not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Server Error" },
      { status: 500 }
    );
  }
}
