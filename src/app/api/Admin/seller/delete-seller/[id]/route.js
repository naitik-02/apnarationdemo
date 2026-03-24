import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CheckAuth from "../../../../../../../middleware/isAuth";
import { logActivity } from "../../../../../../utils/logActivity";

export async function DELETE(req, { params }) {
  try {
    /* ================= AUTH ================= */
    const token = req.cookies.get("adminToken")?.value;
    const admin = await CheckAuth(token);

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

  const { id } = await params;
const sellerId = Number(id);
    
    if (!sellerId || isNaN(sellerId)) {
      return NextResponse.json(
        { message: "Invalid seller ID" },
        { status: 400 }
      );
    }

    /* ================= DELETE ================= */
    const deletedSeller = await prisma.seller.delete({
      where: { id: sellerId },
    });

    /* ================= LOG ================= */
    await logActivity(
      admin,
      "SELLER_DELETED",
      `Seller deleted: ${deletedSeller.name} (ID: ${deletedSeller.id})`
    );

    return NextResponse.json(
      {
        message: "Seller deleted successfully",
        seller: deletedSeller,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Delete Seller error:", error);

    // Prisma "record not found"
    if (error.code === "P2025") {
      return NextResponse.json(
        { error: "Seller not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Server error" },
      { status: 500 }
    );
  }
}
