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
        { message: "State ID is required" },
        { status: 400 }
      );
    }

    // ✅ Update (same logic as Mongo)
    const updated = await prisma.state.update({
      where: { id: Number(id) },

      data: {
        ...(name !== undefined && { name }),
        ...(isActive !== undefined && { isActive }),
      },
    });

    await logActivity(
      admin,
      "UPDATE_STATE",
      `Updated state ${id}`
    );

    return NextResponse.json(
      { message: "State updated", data: updated },
      { status: 200 }
    );

  } catch (err) {
    console.error("UPDATE STATE ERROR:", err);

    // Not found case
    if (err.code === "P2025") {
      return NextResponse.json(
        { message: "State not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Server error" },
      { status: 500 }
    );
  }
}
