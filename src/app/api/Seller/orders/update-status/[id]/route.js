import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CheckSellerAuth from "../../../../../../../middleware/sellerIsAuth";

export async function PATCH(req, { params }) {
  try {
    const token = req.cookies.get("sellerToken")?.value;
    const authSeller = await CheckSellerAuth(token);

    if (!authSeller) {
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

    const validStatuses = [
      "out_for_delivery",
      "accepted",
      "delivered",
      "cancelled",
    ];

    if (!validStatuses.includes(status.toLowerCase())) {
      return NextResponse.json(
        { message: "Invalid status" },
        { status: 400 }
      );
    }

    // ✅ Find order belonging to seller
    const order = await prisma.order.findFirst({
      where: {
        id: Number(id),
        sellerId: Number(authSeller.id),
      },
      include: {
        deliveryPartner: {
          select: { id: true, name: true, phone: true },
        },
        address: true,
      },
    });

    if (!order) {
      return NextResponse.json(
        { message: "Order not found or unauthorized" },
        { status: 404 }
      );
    }

    const updateData = {
      orderStatus: status.toLowerCase(),
    };

    // ✅ Generate OTP if out for delivery
    if (status.toLowerCase() === "out_for_delivery") {
      updateData.deliveryOtp = generateOtp().toString();
    }

    // ✅ Update order
    const updatedOrder = await prisma.order.update({
      where: { id: Number(id) },
      data: updateData,
      include: {
        deliveryPartner: {
          select: { id: true, name: true, phone: true },
        },
        address: true,
      },
    });

    // ✅ Socket events (unchanged logic)
    if (status === "out_for_delivery" && global.io) {
      global.io.to(`user_${updatedOrder.userId}`).emit(
        "delivery-started",
        {
          orderId: updatedOrder.id,
          partner: {
            id: updatedOrder.deliveryPartner?.id,
            name: updatedOrder.deliveryPartner?.name,
            phone: updatedOrder.deliveryPartner?.phone,
          },
        }
      );

      global.io
        .to(`delivery_${updatedOrder.deliveryPartner?.id}`)
        .emit("delivery-started", {
          orderId: updatedOrder.id,
          userLocation: updatedOrder.address?.location,
        });
    }

    if (global.io) {
      global.io.to(`user_${updatedOrder.userId}`).emit(
        "order-status-update",
        { message: "nest step " }
      );
    }

    return NextResponse.json(
      {
        message: "Order status updated successfully",
        order: updatedOrder,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Order PATCH error:", error.message);
    return NextResponse.json(
      { error: error.message || "Something went wrong" },
      { status: 500 }
    );
  }
}

const generateOtp = () => {
  return Math.floor(100000 + Math.random() * 900000);
};
