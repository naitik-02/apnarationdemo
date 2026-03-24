import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import DeliveryPartnerAuth from "../../../../../../../middleware/deliveryPatnerAuth";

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

    const orderStatus = searchParams.get("status") || undefined;
    const startDate = searchParams.get("startDate");
    const endDate = searchParams.get("endDate");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");

    const sellers = await prisma.seller.findMany({
      where: { selectedPartnerId: partner.id },
      select: {
        id: true,
        partnerConnectedAt: true,
      },
    });

    if (!sellers.length) {
      return NextResponse.json(
        {
          message: "No sellers connected",
          orders: [],
          pagination: { total: 0, page, limit, totalPages: 0 },
        },
        { status: 200 }
      );
    }

    const OR = sellers.map((seller) => {
      let createdAtFilter = {
        gte: seller.partnerConnectedAt,
      };

      if (startDate || endDate) {
        createdAtFilter = {};
        if (startDate) createdAtFilter.gte = new Date(startDate);
        if (endDate) createdAtFilter.lte = new Date(endDate);
      }

      return {
        sellerId: seller.id,
        ...(orderStatus && { orderStatus }),
        ...(Object.keys(createdAtFilter).length && {
          createdAt: createdAtFilter,
        }),
      };
    });

    const where = { OR };
    const skip = (page - 1) * limit;
    const total = await prisma.order.count({ where });
    const orders = await prisma.order.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
      include: {
        user: { select: { phone: true } },
        items: {
          include: {
            product: true,
          },
        },
        address: true,
        seller: {
          select: { name: true, city: true },
        },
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
    console.error("Delivery partner orders error:", error.message);
    return NextResponse.json(
      { error: error.message || "Something went wrong" },
      { status: 500 }
    );
  }
}
