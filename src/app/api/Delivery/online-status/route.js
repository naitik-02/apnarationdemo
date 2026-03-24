import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import DeliveryPartnerAuth from "../../../../../middleware/deliveryPatnerAuth";

export async function PUT(req) {
  try {
    const token = req.cookies.get("deliveryToken")?.value;
    const partner = await DeliveryPartnerAuth(token);

    if (!partner) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const { isOnline } = await req.json();

    const updatedPartner = await prisma.deliveryPartner.update({
      where: { id: Number(partner.id) },
      data: {
        isOnline,
        isAvailable: isOnline, 
      },
    });

    return NextResponse.json({
      success: true,
      message: `Partner is now ${isOnline ? "Online" : "Offline"}`,
      partner: updatedPartner,
    });

  } catch (error) {
    console.error("Online status error:", error);

    return NextResponse.json(
      { message: "Server error", error: error.message },
      { status: 500 }
    );
  }
}
