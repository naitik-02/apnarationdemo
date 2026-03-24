import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CheckAuth from "../../../../../../../middleware/isAuth";
import { logActivity } from "../../../../../../utils/logActivity";

export async function DELETE(req, { params }) {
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

    const deleted = await prisma.brand.delete({
      where: { id:numId },
    });

    await logActivity(admin, "DELETE_BRAND", `delete brand: ${numId}`);

    return NextResponse.json(
      { message: "Brand Deleted Successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Brand DELETE error:", error);

    if (error.code === "P2025") {
      return NextResponse.json(
        { message: "Brand not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: error.message || "Something went wrong" },
      { status: 500 }
    );
  }
}
