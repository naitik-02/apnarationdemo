import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CheckAuth from "../../../../../middleware/isAuth";

export async function GET(req) {
  try {
    const token = req.cookies.get("adminToken")?.value;
    const admin = await CheckAuth(token);

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);

    const search = searchParams.get("search") || "";
    const page = parseInt(searchParams.get("page")) || 1;
    const limit = parseInt(searchParams.get("limit")) || 10;
    const kycStatus = searchParams.get("kycStatus") || undefined;
    const storeStatus = searchParams.get("storeStatus") || undefined;

    const skip = (page - 1) * limit;

    // ✅ Build where filter
    const where = {
      AND: [
        search
          ? {
              OR: [
                { name: { contains: search } },
                { email: { contains: search } },
                { phone: { contains: search } },
                { storeName: { contains: search } },
                { storeAddress: { contains: search } },
                { district: { contains: search } },
                { state: { contains: search } },
                { pincode: { contains: search } },
              ],
            }
          : {},
        kycStatus ? { kycStatus } : {},
        storeStatus ? { storeStatus } : {},
      ],
    };

    // ✅ Total count
    const totalSellers = await prisma.seller.count({ where });

    // ✅ Fetch sellers
    const sellers = await prisma.seller.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    });

    const totalPages = Math.ceil(totalSellers / limit);
    const hasNextPage = page < totalPages;
    const hasPrevPage = page > 1;

    return NextResponse.json(
      {
        sellers,
        pagination: {
          currentPage: page,
          totalPages,
          totalSellers,
          hasNextPage,
          hasPrevPage,
          limit,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Get sellers error:", error);
    return NextResponse.json(
      {
        error: "Failed to fetch sellers",
        message: error.message,
      },
      { status: 500 }
    );
  }
}
