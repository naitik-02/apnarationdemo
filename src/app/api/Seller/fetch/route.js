import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CheckSellerAuth from "../../../../../middleware/sellerIsAuth";
import redis from "@/lib/redis";

export async function GET(req) {
  try {
    const token = req.cookies.get("sellerToken")?.value;

    if (!token) {
      return NextResponse.json({
        seller: null,
        message: "Not logged in",
      });
    }

    const seller = await CheckSellerAuth(token);

    if (!seller) {
      return NextResponse.json({
        seller: null,
        message: "Invalid token",
      });
    }

    // ✅ Prisma find seller
    const sellerData = await prisma.seller.findUnique({
      where: { id: Number(seller.id) },
    });

    if (!sellerData) {
      return NextResponse.json(
        { success: false, message: "Seller not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        seller: sellerData,
        message: "Seller fetched from DB",
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Fetch Seller Error:", error);
    return NextResponse.json(
      {
        success: false,
        message: "Server error",
        error: error.message,
      },
      { status: 500 }
    );
  }
}
