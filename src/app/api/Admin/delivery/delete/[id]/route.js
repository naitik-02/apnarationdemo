import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CheckAuth from "../../../../../../../middleware/isAuth";

export async function DELETE(req, { params }) {
  try {
    const token = req.cookies.get("adminToken")?.value;
    const admin = await CheckAuth(token);

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await params;
    const partnerId = Number(id);

    if (!partnerId) {
      return NextResponse.json(
        { message: "Invalid partner ID" },
        { status: 400 }
      );
    }

    const deletedPartner =
      await prisma.deliveryPartner.delete({
        where: { id: partnerId },
      });

    return NextResponse.json(
      { message: "Partner deleted successfully" },
      { status: 200 }
    );

  } catch (err) {
    console.error("Delete partner error:", err);

    if (err.code === "P2025") {
      return NextResponse.json(
        { message: "Delivery partner not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Server error", error: err.message },
      { status: 500 }
    );
  }
}
