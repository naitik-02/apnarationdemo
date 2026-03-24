import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CheckAuth from "../../../../../../../middleware/isAuth";

export async function PUT(req, { params }) {
  try {
    // -------- ADMIN AUTH --------
    const token = req.cookies.get("adminToken")?.value;
    const admin = await CheckAuth(token);

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    // -------- PARAMS --------
    const { id } = await params;
    const partnerId = Number(id);

    if (!partnerId) {
      return NextResponse.json(
        { message: "Invalid partner ID" },
        { status: 400 }
      );
    }

    // -------- BODY --------
    const { status } = await req.json();

    const validStatuses = [
      "pending",
      "under_review",
      "approved",
      "rejected",
      "blocked",
    ];

    if (!validStatuses.includes(status)) {
      return NextResponse.json(
        { error: "Invalid partner status" },
        { status: 400 }
      );
    }

    // -------- UPDATE --------
    const partner =
      await prisma.deliveryPartner.update({
        where: { id: partnerId },
        data: { status },
      });

    return NextResponse.json(
      {
        message: "Partner status updated",
        partner,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Partner verify error:", error);

    // Prisma not found
    if (error.code === "P2025") {
      return NextResponse.json(
        { error: "Delivery partner not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Server error", error: error.message },
      { status: 500 }
    );
  }
}
