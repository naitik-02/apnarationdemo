import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CheckAuth from "../../../../../../middleware/isAuth";

export async function GET(req, { params }) {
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

    // -------- FETCH --------
    const partner = await prisma.deliveryPartner.findUnique({
      where: { id: partnerId },
    });

    if (!partner) {
      return NextResponse.json(
        { message: "Delivery partner not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Partner fetched", partner },
      { status: 200 }
    );

  } catch (err) {
    console.error("Fetch partner error:", err);

    return NextResponse.json(
      { message: "Server error", error: err.message },
      { status: 500 }
    );
  }
}
