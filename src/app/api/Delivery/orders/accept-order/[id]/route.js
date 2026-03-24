import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import DeliveryPartnerAuth from "../../../../../../../middleware/deliveryPatnerAuth";

export async function PUT(req, { params }) {
  try {

    const token = req.cookies.get("deliveryToken")?.value;
    const delivery = await DeliveryPartnerAuth(token);

    if (!delivery) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }
     const {id} = await params ;
    const orderId = Number(id);

    console.log(orderId)

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        notifiedPartners: true,
      },
    });

    if (!order) {
      return NextResponse.json(
        { message: "Order not found" },
        { status: 404 }
      );
    }

    if (order.deliveryPartnerId) {
      return NextResponse.json(
        { message: "Order is already assigned" },
        { status: 403 }
      );
    }

    const isAllowed = order.notifiedPartners.some(
      (p) => p.id === delivery.id
    );

    if (!isAllowed) {
      return NextResponse.json(
        { message: "You are not authorized for this order" },
        { status: 403 }
      );
    }

    const updatedOrder = await prisma.order.update({
      where: { id: orderId },
      data: {
        deliveryPartnerId: delivery.id,
        orderStatus: "accepted",

        notifiedPartners: {
          set: [],
        },
      },
    });


    global.io?.to(`seller_${order.sellerId}`).emit(
      "rider-assigned",
      {
        message: "Rider assigned",
        orderId: order.id,
      }
    );

    return NextResponse.json(
      {
        message: "Order Accepted, pick up hurry",
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("❌ Accept order error:", error);

    return NextResponse.json(
      { message: error.message },
      { status: 500 }
    );
  }
}
