import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CheckAuth from "../../../../../../../../middleware/isAuth";
import { logActivity } from "../../../../../../../utils/logActivity";

export async function PATCH(req) {
  try {
    const token = req.cookies.get("adminToken")?.value;
    const admin = await CheckAuth(token);

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id, name, isActive } = await req.json();

    if (!id) {
      return NextResponse.json(
        { message: "Post office ID required" },
        { status: 400 }
      );
    }

    // ✅ Update post office
    const updated = await prisma.postOffice.update({
      where: { id: Number(id) },

      data: {
        ...(name !== undefined && { name }),
        ...(isActive !== undefined && { isActive }),
      },
    });

    await logActivity(
      admin,
      "UPDATE_POST_OFFICE",
      `Updated post office ${id}`
    );

    return NextResponse.json(
      { message: "Post office updated", data: updated },
      { status: 200 }
    );

  } catch (err) {
    console.error("UPDATE POST OFFICE ERROR:", err);

    // Not found case
    if (err.code === "P2025") {
      return NextResponse.json(
        { message: "Post office not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Server error" },
      { status: 500 }
    );
  }
}
