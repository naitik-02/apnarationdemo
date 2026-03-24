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

    const { isAvailable } = await req.json();

    const currentPartner = await prisma.deliveryPartner.findUnique({
      where: { id: Number(partner.id) },
    });

    if (!currentPartner?.isOnline) {
      return NextResponse.json(
        { message: "Partner must be online to become available" },
        { status: 400 }
      );
    }

    const updatedPartner = await prisma.deliveryPartner.update({
      where: { id: Number(partner.id) },
      data: { isAvailable },
    });

    return NextResponse.json({
      success: true,
      message: `Partner is now ${
        isAvailable ? "Available" : "Not Available"
      }`,
      partner: updatedPartner,
    });

  } catch (error) {
    console.error("Availability error:", error);

    return NextResponse.json(
      { message: "Server error", error: error.message },
      { status: 500 }
    );
  }
}
