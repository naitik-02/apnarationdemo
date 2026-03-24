import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import DeliveryPartnerAuth from "../../../../../middleware/deliveryPatnerAuth";

export async function GET(req) {
  try {
    const token = req.cookies.get("deliveryToken")?.value;
    const partner = await DeliveryPartnerAuth(token);

    if (!partner) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const partnerId = Number(partner.id);

    const now = new Date();

    const startOfToday = new Date();
    startOfToday.setHours(0, 0, 0, 0);

    const startOfWeek = new Date();
    startOfWeek.setDate(startOfWeek.getDate() - 7);

    const startOfMonth = new Date(
      now.getFullYear(),
      now.getMonth(),
      1
    );

    const startOfYear = new Date(
      now.getFullYear(),
      0,
      1
    );

    const getStats = async (startDate) => {
      const result = await prisma.order.aggregate({
        where: {
          deliveryPartnerId: partnerId,
          orderStatus: "delivered",
          deliveredAt: startDate
            ? { gte: startDate }
            : undefined,
        },
        _count: { id: true },
        _sum: { deliveryCharge: true },
      });

      return {
        orders: result._count.id || 0,
        earnings: result._sum.deliveryCharge || 0,
      };
    };

    const overall = await getStats();
    const today = await getStats(startOfToday);
    const weekly = await getStats(startOfWeek);
    const monthly = await getStats(startOfMonth);
    const yearly = await getStats(startOfYear);

    return NextResponse.json({
      success: true,
      analytics: {
        overall: {
          totalOrders: overall.orders,
          totalEarnings: overall.earnings,
        },
        today,
        weekly,
        monthly,
        yearly,
      },
    });

  } catch (error) {
    console.error("Analytics Error:", error);

    return NextResponse.json(
      { message: "Server error", error: error.message },
      { status: 500 }
    );
  }
}
