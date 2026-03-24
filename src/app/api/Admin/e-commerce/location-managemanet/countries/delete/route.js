import { NextResponse } from "next/server";
import prisma from "../../../../../../../lib/prisma";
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
        { message: "Country ID required" },
        { status: 400 }
      );
    }

    // ✅ Delete
    await prisma.country.delete({
      where: { id: Number(id) },
    });

    await logActivity(
      admin,
      "DELETE_COUNTRY",
      `Deleted country ${id}`
    );

    return NextResponse.json(
      { message: "Country deleted" },
      { status: 200 }
    );

  } catch (err) {
    console.error("DELETE COUNTRY ERROR:", err);

    // Not found case
    if (err.code === "P2025") {
      return NextResponse.json(
        { message: "Country not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Server error" },
      { status: 500 }
    );
  }
}
