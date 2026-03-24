import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CheckSellerAuth from "../../../../../../middleware/sellerIsAuth";

export async function GET(req) {
  try {
    const token = req.cookies.get("sellerToken")?.value;
    const authSeller = await CheckSellerAuth(token);

    if (!authSeller) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const sellerId = Number(authSeller.id);

    const now = new Date();

    const startOfThisWeek = new Date(now);
    const dayOfWeek = now.getDay();
    const daysToMonday = dayOfWeek === 0 ? 6 : dayOfWeek - 1;

    startOfThisWeek.setDate(now.getDate() - daysToMonday);
    startOfThisWeek.setHours(0, 0, 0, 0);

    const endOfThisWeek = new Date(startOfThisWeek);
    endOfThisWeek.setDate(startOfThisWeek.getDate() + 7);

    const startOfLastWeek = new Date(startOfThisWeek);
    startOfLastWeek.setDate(startOfThisWeek.getDate() - 7);

    const endOfLastWeek = new Date(startOfThisWeek);

    // ✅ Overall stats
    const totalOrders = await prisma.order.count({
      where: { sellerId },
    });

    const totalProductsAgg = await prisma.order.aggregate({
      where: { sellerId },
      _sum: { totalItems: true },
    });

    const totalEarningsAgg = await prisma.order.aggregate({
      where: { sellerId },
      _sum: { totalAmount: true },
    });

    // ✅ This week
    const thisWeekOrders = await prisma.order.count({
      where: {
        sellerId,
        createdAt: {
          gte: startOfThisWeek,
          lt: endOfThisWeek,
        },
      },
    });

    const thisWeekEarningsAgg = await prisma.order.aggregate({
      where: {
        sellerId,
        createdAt: {
          gte: startOfThisWeek,
          lt: endOfThisWeek,
        },
      },
      _sum: { totalAmount: true },
    });

    // ✅ Last week
    const lastWeekOrders = await prisma.order.count({
      where: {
        sellerId,
        createdAt: {
          gte: startOfLastWeek,
          lt: endOfLastWeek,
        },
      },
    });

    const lastWeekEarningsAgg = await prisma.order.aggregate({
      where: {
        sellerId,
        createdAt: {
          gte: startOfLastWeek,
          lt: endOfLastWeek,
        },
      },
      _sum: { totalAmount: true },
    });

    // ✅ Final result
    const dashboardStats = {
      totalOrders,
      totalProducts: totalProductsAgg._sum.totalItems || 0,
      totalEarnings: totalEarningsAgg._sum.totalAmount || 0,

      thisWeek: {
        orders: thisWeekOrders,
        earnings: thisWeekEarningsAgg._sum.totalAmount || 0,
      },

      lastWeek: {
        orders: lastWeekOrders,
        earnings: lastWeekEarningsAgg._sum.totalAmount || 0,
      },

      weeklyGrowth: {
        orders: thisWeekOrders - lastWeekOrders,
        earnings:
          (thisWeekEarningsAgg._sum.totalAmount || 0) -
          (lastWeekEarningsAgg._sum.totalAmount || 0),
      },
    };

    return NextResponse.json({ stats: dashboardStats });
  } catch (err) {
    console.error("Stats error:", err.message);
    return NextResponse.json(
      { error: err.message },
      { status: 500 }
    );
  }
}
