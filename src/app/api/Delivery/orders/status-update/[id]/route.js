import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import DeliveryPartnerAuth from "../../../../../../../middleware/deliveryPatnerAuth";

export async function PATCH(req, { params }) {
  try {
    console.log("➡️ Update delivery status");

    const token = req.cookies.get("deliveryToken")?.value;
    const partner = await DeliveryPartnerAuth(token);

    if (!partner) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }
  const {id} = await params ;
    const orderId = Number(id);
    const { status } = await req.json();

    const allowedStatuses = [
      "out_for_delivery",
      "delivered",
      "cancelled",
    ];

    if (!allowedStatuses.includes(status?.toLowerCase())) {
      return NextResponse.json(
        { message: "Invalid status" },
        { status: 400 }
      );
    }

    // ✅ Fetch order
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        seller: {
          select: {
            id: true,
            selectedPartnerId: true,
            partnerConnectedAt: true,
          },
        },
      },
    });

    if (!order) {
      return NextResponse.json(
        { message: "Order not found" },
        { status: 404 }
      );
    }

    const seller = order.seller;

    // ❌ Check seller assigned partner
    if (!seller || seller.selectedPartnerId !== partner.id) {
      return NextResponse.json(
        { message: "Unauthorized order access" },
        { status: 403 }
      );
    }

    // ❌ Old orders check
    if (
      seller.partnerConnectedAt &&
      order.createdAt < seller.partnerConnectedAt
    ) {
      return NextResponse.json(
        { message: "Cannot update old orders" },
        { status: 403 }
      );
    }

    // ✅ Update status
    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: {
        orderStatus: status.toLowerCase(),
      },
    });

    console.log("✅ Status updated:", status);

    return NextResponse.json(
      {
        message: "Order status updated successfully",
        order: updatedOrder,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("❌ Delivery order update error:", error);

    return NextResponse.json(
      { message: "Server error" },
      { status: 500 }
    );
  }
}
