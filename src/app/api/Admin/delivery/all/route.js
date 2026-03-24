import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CheckAuth from "../../../../../../middleware/isAuth";

export async function GET(req) {
  try {
    // -------- ADMIN AUTH --------
    const token = req.cookies.get("adminToken")?.value;
    const admin = await CheckAuth(token);

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    // -------- QUERY PARAMS --------
    const { searchParams } = new URL(req.url);

    const search = searchParams.get("search")?.trim() || "";
    const status = searchParams.get("status") || "";
    const page = Number(searchParams.get("page")) || 1;
    const limit = 10;

    const skip = (page - 1) * limit;

    // -------- WHERE BUILD --------
    let where = {};

    // 🔍 Search
    if (search) {
      where.OR = [
        { name: { contains: search, mode: "insensitive" } },
        { phone: { contains: search } },
      ];
    }

    // 📌 Status filter
    const validStatuses = [
      "pending",
      "approved",
      "rejected",
      "under_review",
      "blocked",
    ];

    if (status && validStatuses.includes(status)) {
      where.status = status;
    }

    // -------- FETCH --------
    const [partners, total] = await Promise.all([
      prisma.deliveryPartner.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
        select: {
          id: true,
          name: true,
          phone: true,
          status: true,
          vehicleType: true,
          isOnline: true,
          createdAt: true,
        },
      }),

      prisma.deliveryPartner.count({ where }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return NextResponse.json(
      {
        message: "Partners fetched successfully",
        pagination: {
          total,
          page,
          totalPages,
          limit,
        },
        partners,
      },
      { status: 200 }
    );

  } catch (err) {
    console.error("Fetch partners error:", err);

    return NextResponse.json(
      { message: "Server error", error: err.message },
      { status: 500 }
    );
  }
}
