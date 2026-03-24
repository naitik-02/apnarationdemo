import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CheckAuth from "../../../../../../../../middleware/isAuth";
import { logActivity } from "../../../../../../../utils/logActivity";

export async function DELETE(req) {
  try {
    const token = req.cookies.get("adminToken")?.value;
    const admin = await CheckAuth(token);

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await req.json();

    if (!id) {
      return NextResponse.json(
        { message: "District ID required" },
        { status: 400 }
      );
    }

    // ✅ Delete district
    await prisma.district.delete({
      where: { id: Number(id) },
    });

    await logActivity(
      admin,
      "DELETE_DISTRICT",
      `Deleted district ${id}`
    );

    return NextResponse.json(
      { message: "District deleted" },
      { status: 200 }
    );

  } catch (err) {
    console.error("DELETE DISTRICT ERROR:", err);

    // Not found case
    if (err.code === "P2025") {
      return NextResponse.json(
        { message: "District not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Server error" },
      { status: 500 }
    );
  }
}
