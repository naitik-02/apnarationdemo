import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CheckAuth from "../../../../../middleware/isAuth";

export async function GET(req) {
  try {
    // ✅ Auth
    const token = req.cookies.get("adminToken")?.value;

    const admin = await CheckAuth(token);

    if (!admin) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    if (!admin.permissions.includes("view_activities")) {
      return NextResponse.json(
        { error: "Not authorized" },
        { status: 403 }
      );
    }

    // ✅ Query params
    const { searchParams } = new URL(req.url);

    const page = parseInt(searchParams.get("page")) || 1;
    const limit = parseInt(searchParams.get("limit")) || 10;

    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");

    // ✅ Build filter
    const where = {};

    if (startDate && endDate) {
      where.createdAt = {
        gte: new Date(startDate),
        lte: new Date(endDate + "T23:59:59")
      };
    }

    // ✅ Total count
    const total = await prisma.activityLog.count({
      where
    });

    // ✅ Fetch activities
    const activities = await prisma.activityLog.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            role: true,
            email: true
          }
        }
      },
      orderBy: {
        createdAt: "desc"
      },
      skip: (page - 1) * limit,
      take: limit
    });

    return NextResponse.json(
      {
        activities,
        pagination: {
          total,
          page,
          pages: Math.ceil(total / limit)
        }
      },
      { status: 200 }
    );

  } catch (error) {
    return NextResponse.json(
      { error: error.message || "Server error" },
      { status: 500 }
    );
  }
}
