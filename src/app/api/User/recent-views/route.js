import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CustomerIsAuth from "../../../../../middleware/customerIsAuth";

export async function POST(req) {
  try {
    const token = req.cookies.get("token")?.value;
    const user = await CustomerIsAuth(token);

    if (!user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { productId, sellerId } = body;

    if (!productId || !sellerId) {
      return NextResponse.json(
        { success: false, message: "Missing fields" },
        { status: 400 }
      );
    }

    const userId = user.id; // ✅ FIX

    // 🔥 Upsert
    await prisma.recentView.upsert({
      where: {
        userId_productId_sellerId: {
          userId,
          productId,
          sellerId,
        },
      },
      update: {
        viewedAt: new Date(),
      },
      create: {
        userId,
        productId,
        sellerId,
      },
    });

    // 🔥 Keep only latest 15
    const recentItems = await prisma.recentView.findMany({
      where: { userId },
      orderBy: { viewedAt: "desc" },
      select: { id: true },
    });

    if (recentItems.length > 15) {
      const idsToDelete = recentItems.slice(15).map((item) => item.id);

      await prisma.recentView.deleteMany({
        where: {
          id: { in: idsToDelete },
        },
      });
    }

    return NextResponse.json({
      success: true,
      message: "Recent view added",
    });
  } catch (error) {
    console.log(error);
    return NextResponse.json(
      { success: false, message: "Server Error" },
      { status: 500 }
    );
  }
}



export async function GET(req) {
  try {
    const token = req.cookies.get("token")?.value;
    const user = await CustomerIsAuth(token);

    if (!user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const userId = user.id;

    const recent = await prisma.recentView.findMany({
      where: { userId },
      orderBy: { viewedAt: "desc" },
      take: 15,
      include: {
        product: {
          include: {
            units: true, // 🔥 ADD THIS
          },
        },
      },
    });

    // 🔥 Transform response
    const formatted = recent.map((item) => ({
      ...item.product,
      sellerId: item.sellerId,
      viewedAt: item.viewedAt,
    }));

    return NextResponse.json({
      success: true,
      data: formatted,
    });
  } catch (error) {
    console.log(error);
    return NextResponse.json(
      { success: false, message: "Server Error" },
      { status: 500 }
    );
  }
}