import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import DeliveryPartnerAuth from "../../../../middleware/deliveryPatnerAuth";

export async function GET(req) {
  try {
    // -------- AUTH --------
    const token = req.cookies.get("deliveryToken")?.value;
    const partner = await DeliveryPartnerAuth(token);

    if (!partner) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const partnerId = Number(partner.id);

    // -------- DATE CALCULATION --------
    const now = new Date();

    const startOfThisWeek = new Date(now);
    const day = now.getDay();
    const diffToMonday = day === 0 ? 6 : day - 1;

    startOfThisWeek.setDate(now.getDate() - diffToMonday);
    startOfThisWeek.setHours(0, 0, 0, 0);

    const endOfThisWeek = new Date(startOfThisWeek);
    endOfThisWeek.setDate(startOfThisWeek.getDate() + 7);

    const startOfLastWeek = new Date(startOfThisWeek);
    startOfLastWeek.setDate(startOfThisWeek.getDate() - 7);

    const endOfLastWeek = new Date(startOfThisWeek);

    // -------- HELPER --------
    const getStats = async (start, end) => {
      const res = await prisma.order.aggregate({
        where: {
          deliveryPartnerId: partnerId,
          orderStatus: "delivered",
          ...(start && end && {
            createdAt: { gte: start, lt: end },
          }),
        },
        _count: { id: true },
        _sum: { deliveryCharge: true },
      });

      return {
        orders: res._count.id || 0,
        earnings: res._sum.deliveryCharge || 0,
      };
    };

    // -------- PARALLEL FETCH --------
    const [overall, thisWeek, lastWeek] =
      await Promise.all([
        getStats(),
        getStats(startOfThisWeek, endOfThisWeek),
        getStats(startOfLastWeek, endOfLastWeek),
      ]);

    const dashboardStats = {
      totalOrders: overall.orders,
      totalEarnings: overall.earnings,

      thisWeek,
      lastWeek,

      weeklyGrowth: {
        orders: thisWeek.orders - lastWeek.orders,
        earnings: thisWeek.earnings - lastWeek.earnings,
      },
    };

    return NextResponse.json(
      {
        message: "Dashboard stats fetched",
        stats: dashboardStats,
      },
      { status: 200 }
    );

  } catch (err) {
    console.error("Dashboard stats error:", err);

    return NextResponse.json(
      { error: "Server error", details: err.message },
      { status: 500 }
    );
  }
}
