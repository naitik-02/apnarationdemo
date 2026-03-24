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

    const { latitude, longitude } = await req.json();

    if (typeof latitude !== "number" || typeof longitude !== "number") {
      return NextResponse.json(
        { message: "Invalid latitude or longitude" },
        { status: 400 }
      );
    }

    await prisma.deliveryPartner.update({
      where: { id: Number(partner.id) },
      data: {
        latitude,
        longitude,
        lastUpdated: new Date(),
      },
    });

    return NextResponse.json({
      success: true,
      message: "Location updated successfully",
    });

  } catch (error) {
    console.error("Location update error:", error);

    return NextResponse.json(
      { message: "Server error", error: error.message },
      { status: 500 }
    );
  }
}
