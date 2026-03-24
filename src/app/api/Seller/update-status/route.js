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

    const { status } = await req.json();

    const dbSeller = await prisma.seller.findUnique({
      where: { id: Number(seller.id) },
    });

    if (!dbSeller) {
      return NextResponse.json(
        { error: "Seller not found" },
        { status: 404 }
      );
    }

    if (dbSeller.kycStatus !== "verified") {
      return NextResponse.json(
        { message: "Verify KYC first" },
        { status: 400 }
      );
    }

    const updatedSeller = await prisma.seller.update({
      where: { id: Number(seller.id) },
      data: { storeStatus: status },
    });

    return NextResponse.json(
      {
        message: "Status Updated",
        seller: updatedSeller,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Update KYC error:", error);
    return NextResponse.json(
      { message: error.message },
      { status: 500 }
    );
  }
}
