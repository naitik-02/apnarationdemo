import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import DeliveryPartnerIsAuth from "../../../../../../middleware/deliveryPatnerAuth";

export async function GET(req) {
  try {
    console.log("➡️ Fetch notified orders API");

    const token = req.cookies.get("deliveryToken")?.value;
    const delivery = await DeliveryPartnerIsAuth(token);

    if (!delivery) {
      return NextResponse.json(
        { message: "Not authenticated" },
        { status: 401 }
      );
    }

    console.log("✅ Delivery Partner:", delivery.id);

    const orders = await prisma.order.findMany({
      where: {
        notifiedPartners: {
          some: {
            id: delivery.id,
          },
        },
      },

      include: {
        user: {
          select: { phone: true },
        },

        address: true,

        seller: {
          select: {
            storeName: true,
            storeAddress: true,
            phone: true,
            latitude: true,
            longitude: true,
          },
        },

        items: {
          include: {
            product: {
              select: {
                title: true,
                
              },
            },
          },
        },
      },

      orderBy: {
        createdAt: "desc",
      },
    });

    console.log("📦 Orders found:", orders.length);

    return NextResponse.json(
      {
        success: true,
        total: orders.length,
        orders,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("❌ FETCH NOTIFIED ORDERS ERROR:", error);

    return NextResponse.json(
      { message: "Server error" },
      { status: 500 }
    );
  }
}
