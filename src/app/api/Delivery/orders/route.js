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

    const { searchParams } = new URL(req.url);

    const status = searchParams.get("status");
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const limit = 10;
    const skip = (page - 1) * limit;

    // ✅ Filter
    const where = {
      deliveryPartnerId: partner.id,
      ...(status && { orderStatus: status }),
    };

    // ✅ Total count
    const total = await prisma.order.count({ where });

    // ✅ Orders fetch
    const orders = await prisma.order.findMany({
      where,
      orderBy: {
        createdAt: "desc",
      },
      skip,
      take: limit,
      include: {
        user: {
          select: {
            id: true,
            phone: true,
          },
        },

        items: {
          include: {
            product: true,
          },
        },

        deliveryPartner: true,
        address: true,
        seller: true,
      },
    });

    return NextResponse.json(
      {
        message: "Orders fetched successfully",
        orders,
        pagination: {
          total,
          page,
          totalPages: Math.ceil(total / limit),
        },
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("Fetch orders error:", error);

    return NextResponse.json(
      { message: error.message || "Server error" },
      { status: 500 }
    );
  }
}
