import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CheckSellerAuth from "../../../../../middleware/sellerIsAuth";

export async function PUT(req) {
  try {
    const token = req.cookies.get("sellerToken")?.value;
    const seller = await CheckSellerAuth(token);

    if (!seller) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { name, email, phone, storeName, storeAddress } = body;

    // ✅ Prisma update
    const updatedSeller = await prisma.seller.update({
      where: { id: Number(seller.id) },
      data: {
        name,
        email,
        phone,
        storeName,
        storeAddress,
      },
    });

    if (!updatedSeller) {
      return NextResponse.json(
        { error: "Seller not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        message: "Seller general info updated",
        seller: updatedSeller,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Update general info error:", error);
    return NextResponse.json(
      { message: error.message },
      { status: 500 }
    );
  }
}
