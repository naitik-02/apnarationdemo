import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CustomerIsAuth from "../../../../../../middleware/customerIsAuth";

export async function GET(req) {
  try {
    const token = req.cookies.get("token")?.value;
    const user = await CustomerIsAuth(token);

    if (!user) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);
    const page = parseInt(searchParams.get("page") || "1");

    const limit = 5;
    const skip = (page - 1) * limit;

    const totalOrders = await prisma.order.count({
      where: { userId: Number(user.id) },
    });

    const totalPages = Math.ceil(totalOrders / limit);

    const orders = await prisma.order.findMany({
      where: { userId: Number(user.id) },
      include: {
        items: {
          include: {
            product: true, 
          },
        },
        address: true,
        deliveryPartner: {
          select: {
            id: true,
            name: true,
            phone: true,
            latitude: true,
            longitude: true,
          },
        },
      },
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
    });

    return NextResponse.json({
      orders,
      currentPage: page,
      totalPages,
      totalOrders,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    });

  } catch (error) {
    return NextResponse.json(
      { message: error.message },
      { status: 500 }
    );
  }
}
