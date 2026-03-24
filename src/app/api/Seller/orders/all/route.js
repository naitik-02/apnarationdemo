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

    const { searchParams } = new URL(req.url);

    const orderStatus = searchParams.get("status") || undefined;
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");

    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");

    const skip = (page - 1) * limit;

    // ✅ Build where filter
    const where = {
      sellerId: Number(authSeller.id),
      ...(orderStatus && { orderStatus }),
      ...((startDate || endDate) && {
        createdAt: {
          ...(startDate && { gte: new Date(startDate) }),
          ...(endDate && { lte: new Date(endDate) }),
        },
      }),
    };

    // ✅ Count
    const total = await prisma.order.count({ where });

    console.log("Filter being applied:", where);

    // ✅ Fetch orders
    const orders = await prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
      include: {
        deliveryPartner: {
          select: { name: true, phone: true },
        },
        user: {
          select: { phone: true },
        },
        items: {
          include: {
            product: true,
          },
        },
        address: true,
      },
    });

    return NextResponse.json(
      {
        message: "Orders fetched successfully",
        orders,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Orders GET error:", error.message);
    return NextResponse.json(
      { error: error.message || "Something went wrong" },
      { status: 500 }
    );
  }
}
