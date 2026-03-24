import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CheckAuth from "../../../../../../../middleware/isAuth";
import { logActivity } from "../../../../../../utils/logActivity";

export async function PUT(req, { params }) {
  try {
    const token = req.cookies.get("adminToken")?.value;
    const admin = await CheckAuth(token);

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { status } = body;

    if (!["pending", "verified", "rejected"].includes(status)) {
      return NextResponse.json(
        { error: "Invalid KYC status" },
        { status: 400 }
      );
    }

  const { id } = await params;
const sellerId = Number(id);
    

    if (!sellerId) {
      return NextResponse.json(
        { message: "Invalid seller ID" },
        { status: 400 }
      );
    }

    const updatedSeller = await prisma.seller.update({
      where: { id: sellerId },
      data: {
        kycStatus: status,
      },
    });

    await logActivity(
      admin,
      "SELLER_KYC_STATUS_CHANGED",
      `KYC status updated to ${status} for seller: ${updatedSeller.name}`
    );

    return NextResponse.json(
      {
        message: "KYC status updated",
        seller: updatedSeller,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Update KYC status error:", error);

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
