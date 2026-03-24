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

    const { id, code, isActive } = await req.json();

    if (!id) {
      return NextResponse.json(
        { message: "Pincode ID required" },
        { status: 400 }
      );
    }

    // ✅ Same regex validation
    if (code && !/^[0-9]{6}$/.test(code)) {
      return NextResponse.json(
        { message: "Invalid pincode format" },
        { status: 400 }
      );
    }

    // ✅ Update pincode
    const updated = await prisma.pincode.update({
      where: { id: Number(id) },

      data: {
        ...(code !== undefined && { code }),
        ...(isActive !== undefined && { isActive }),
      },
    });

    await logActivity(
      admin,
      "UPDATE_PINCODE",
      `Updated pincode ${id}`
    );

    return NextResponse.json(
      { message: "Pincode updated", data: updated },
      { status: 200 }
    );

  } catch (err) {
    console.error("UPDATE PINCODE ERROR:", err);

    // Not found case
    if (err.code === "P2025") {
      return NextResponse.json(
        { message: "Pincode not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Server error" },
      { status: 500 }
    );
  }
}
