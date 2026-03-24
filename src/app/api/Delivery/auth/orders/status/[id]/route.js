import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import DeliveryPartnerAuth from "../../../../../../../../middleware/deliveryPatnerAuth";

export async function PATCH(req, { params }) {
  try {
    const token = req.cookies.get("deliveryToken")?.value;
    const partner = await DeliveryPartnerAuth(token);

    if (!partner) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = params;
    const { status } = await req.json();

    if (!status) {
      return NextResponse.json(
        { message: "Status is required" },
        { status: 400 }
      );
    }

    const validStatuses = ["pending", "delivered", "cancelled"];
    if (!validStatuses.includes(status.toLowerCase())) {
      return NextResponse.json(
        {
          message:
            "Invalid status. Allowed: pending, delivered, cancelled",
        },
        { status: 400 }
      );
    }

    const order = await prisma.order.findUnique({
      where: { id: Number(id) },
    });

    if (!order) {
      return NextResponse.json(
        { message: "Order not found" },
        { status: 404 }
      );
    }

    const seller = await prisma.seller.findUnique({
      where: { id: order.sellerId },
    });

    if (
      !seller ||
      !seller.selectedPartnerId ||
      seller.selectedPartnerId !== partner.id
    ) {
      return NextResponse.json(
        { message: "Unauthorized to update this order" },
        { status: 403 }
      );
    }

    if (
      seller.partnerConnectedAt &&
      order.createdAt < seller.partnerConnectedAt
    ) {
      return NextResponse.json(
        { message: "Cannot update orders before partner connection" },
        { status: 403 }
      );
    }

    const updatedOrder = await prisma.order.update({
      where: { id: Number(id) },
      data: {
        orderStatus: status.toLowerCase(),
      },
    });

    return NextResponse.json(
      {
        message: "Order status updated successfully",
        order: updatedOrder,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Delivery partner order PATCH error:", error.message);
    return NextResponse.json(
      { error: error.message || "Something went wrong" },
      { status: 500 }
    );
  }
}
