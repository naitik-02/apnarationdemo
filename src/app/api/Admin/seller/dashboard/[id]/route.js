import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CheckAuth from "../../../../../../../middleware/isAuth";

export async function GET(req, { params }) {
  try {
    const token = req.cookies.get("adminToken")?.value;
    const admin = await CheckAuth(token);
    if (!admin)
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    const { id } = await params;
    const sellerId = Number(id);

    if (!sellerId || isNaN(sellerId))
      return NextResponse.json(
        { message: "Invalid seller id" },
        { status: 400 },
      );

    const now = new Date();

    const { searchParams } = new URL(req.url);

    const filterYear = searchParams.get("year");
    const filterMonth = searchParams.get("month");
    const filterStatus = searchParams.get("status");

    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const skip = (page - 1) * limit;

    /* ================= DATE FILTER ================= */
    let createdAtFilter = {};

    if (filterYear) {
      const yearStart = new Date(+filterYear, 0, 1);
      const yearEnd = new Date(+filterYear + 1, 0, 1);

      createdAtFilter = { gte: yearStart, lt: yearEnd };

      if (filterMonth) {
        const monthStart = new Date(+filterYear, +filterMonth - 1, 1);
        const monthEnd = new Date(+filterYear, +filterMonth, 1);

        createdAtFilter = { gte: monthStart, lt: monthEnd };
      }
    }

    const where = {
      sellerId,
      ...(filterStatus && { orderStatus: filterStatus }),
      ...(Object.keys(createdAtFilter).length && {
        createdAt: createdAtFilter,
      }),
    };

    /* ================= WEEK RANGES ================= */
    const startOfThisWeek = new Date(now);
    const day = now.getDay();
    const diff = day === 0 ? 6 : day - 1;

    startOfThisWeek.setDate(now.getDate() - diff);
    startOfThisWeek.setHours(0, 0, 0, 0);

    const endOfThisWeek = new Date(startOfThisWeek);
    endOfThisWeek.setDate(startOfThisWeek.getDate() + 7);

    const startOfLastWeek = new Date(startOfThisWeek);
    startOfLastWeek.setDate(startOfThisWeek.getDate() - 7);

    /* ================= STATS ================= */

    const [
      totalOrders,
      totals,
      thisWeekOrders,
      thisWeekEarnings,
      lastWeekOrders,
      lastWeekEarnings,
      availableYearsRaw,
      statusBreakdown,
      orders,
      totalFilteredOrders,
    ] = await Promise.all([
      prisma.order.count({ where: { sellerId } }),

      prisma.order.aggregate({
        where: { sellerId },
        _sum: { totalItems: true, totalAmount: true },
      }),

      prisma.order.count({
        where: {
          sellerId,
          createdAt: { gte: startOfThisWeek, lt: endOfThisWeek },
        },
      }),

      prisma.order.aggregate({
        where: {
          sellerId,
          createdAt: { gte: startOfThisWeek, lt: endOfThisWeek },
        },
        _sum: { totalAmount: true },
      }),

      prisma.order.count({
        where: {
          sellerId,
          createdAt: { gte: startOfLastWeek, lt: startOfThisWeek },
        },
      }),

      prisma.order.aggregate({
        where: {
          sellerId,
          createdAt: { gte: startOfLastWeek, lt: startOfThisWeek },
        },
        _sum: { totalAmount: true },
      }),

      prisma.order.findMany({
        where: { sellerId },
        select: { createdAt: true },
        distinct: ["createdAt"],
      }),

      prisma.order.groupBy({
        by: ["orderStatus"],
        where: { sellerId },
        _count: true,
      }),

      prisma.order.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
        select: {
          id: true,
          totalAmount: true,
          totalItems: true,
          orderStatus: true,
          createdAt: true,
          address: true,
        },
      }),

      prisma.order.count({ where }),
    ]);

    /* ================= FORMAT ================= */

    const availableYears = [
      ...new Set(
        availableYearsRaw.map((o) => new Date(o.createdAt).getFullYear()),
      ),
    ].sort((a, b) => b - a);

    const dashboardStats = {
      totalOrders,
      totalProducts: totals._sum.totalItems || 0,
      totalEarnings: totals._sum.totalAmount || 0,

      thisWeek: {
        orders: thisWeekOrders,
        earnings: thisWeekEarnings._sum.totalAmount || 0,
      },

      lastWeek: {
        orders: lastWeekOrders,
        earnings: lastWeekEarnings._sum.totalAmount || 0,
      },

      weeklyGrowth: {
        orders: thisWeekOrders - lastWeekOrders,
        earnings:
          (thisWeekEarnings._sum.totalAmount || 0) -
          (lastWeekEarnings._sum.totalAmount || 0),
      },

      availableYears,

      statusBreakdown: statusBreakdown.map((s) => ({
        status: s.orderStatus,
        count: s._count,
      })),
    };

    return NextResponse.json({
      stats: dashboardStats,
      orders,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalFilteredOrders / limit),
        totalOrders: totalFilteredOrders,
        limit,
      },
    });
  } catch (err) {
    console.error("Stats error:", err);

    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
