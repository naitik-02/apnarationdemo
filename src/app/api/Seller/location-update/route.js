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
    const { latitude, longitude, postoffice, district, state, pincode } = body;

    if (!latitude || !longitude) {
      return NextResponse.json(
        { error: "Invalid location" },
        { status: 400 }
      );
    }

    // ✅ Prisma update
    const updatedSeller = await prisma.seller.update({
      where: { id: Number(seller.id) },
      data: {
        latitude: Number(latitude),
        longitude: Number(longitude),
        district,
        postoffice,
        state,
        pincode,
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
        message: "Seller location updated",
        seller: updatedSeller,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Update location error:", error);
    return NextResponse.json(
      { message: error.message },
      { status: 500 }
    );
  }
}
