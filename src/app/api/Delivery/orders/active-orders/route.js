import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import deliveryPartnerAuth from "../../../../../../middleware/deliveryPatnerAuth";

export async function GET(req) {
  try {

    const token = req.cookies.get("deliveryToken")?.value;
    const deliveryPartner = await deliveryPartnerAuth(token);

    if (!deliveryPartner) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    console.log("✅ Partner:", deliveryPartner.id);

    const orders = await prisma.order.findMany({
      where: {
        deliveryPartnerId: deliveryPartner.id,
        orderStatus: {
          in: ["accepted", "out_for_delivery"],
        },
      },

      select: {
        id: true,
        orderStatus: true,
        createdAt: true,
      },

      orderBy: {
        createdAt: "asc",
      },
    });

    console.log("📦 Orders found:", orders.length);

    return NextResponse.json(
      {
        count: orders.length,
        orders: orders.map((o) => ({
          orderId: o.id,
          status: o.orderStatus,
        })),
      },
      { status: 200 }
    );

  } catch (err) {
    console.error("❌ Recent orders error:", err);

    return NextResponse.json(
      { message: "Something went wrong" },
      { status: 500 }
    );
  }
}
