import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CustomerIsAuth from "../../../../../../../middleware/customerIsAuth";

export async function GET(req, { params }) {
  try {
    const token = req.cookies.get("token")?.value;
    const user = await CustomerIsAuth(token);

    if (!user) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await  params;

    if (!id) {
      return NextResponse.json(
        { message: "Order ID required" },
        { status: 400 }
      );
    }


    const complaint = await prisma.complaint.findFirst({
      where: { orderId: Number(id) },
      include: {
        user: {
          select: { id: true,phone: true },
        },
        order: {
          select: { id: true, totalAmount: true, orderStatus: true },
        },
      },
    });

    console.log("Complaint found:", complaint);

    if (!complaint) {
      return NextResponse.json(
        {
          message: "No complaint found for this order",
          data: null,
        },
        { status: 200 }
      );
    }

    if (complaint.userId !== Number(user.id)) {
      return NextResponse.json(
        { message: "Access denied" },
        { status: 403 }
      );
    }

    return NextResponse.json(
      {
        message: "Complaint fetched successfully",
        data: complaint,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Complaint GET by Order error:", error.message);

    return NextResponse.json(
      { message: error.message || "Failed to fetch complaint" },
      { status: 500 }
    );
  }
}
