import { NextResponse } from "next/server";
import prisma from "../../../../../../../lib/prisma";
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

    const { id, name, code, isActive } = await req.json();

    if (!id) {
      return NextResponse.json(
        { message: "Country ID required" },
        { status: 400 }
      );
    }

    // ✅ Update
    const updated = await prisma.country.update({
      where: { id: Number(id) },

      data: {
        ...(name !== undefined && { name }),
        ...(code !== undefined && { code }),
        ...(isActive !== undefined && { isActive }),
      },
    });

    await logActivity(
      admin,
      "UPDATE_COUNTRY",
      `Updated country ${id}`
    );

    return NextResponse.json(
      { message: "Country updated", data: updated },
      { status: 200 }
    );

  } catch (err) {
    console.error("UPDATE COUNTRY ERROR:", err);

    // Not found
    if (err.code === "P2025") {
      return NextResponse.json(
        { message: "Country not found" },
        { status: 404 }
      );
    }

    // Unique constraint
    if (err.code === "P2002") {
      return NextResponse.json(
        { message: "Country name already exists" },
        { status: 409 }
      );
    }

    return NextResponse.json(
      { message: "Server error" },
      { status: 500 }
    );
  }
}
