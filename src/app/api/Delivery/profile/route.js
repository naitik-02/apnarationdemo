import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import DeliveryPartnerIsAuth from "../../../../../middleware/deliveryPatnerAuth";

export async function GET(req) {
  try {
    console.log("➡️ Fetch partner profile");

    const token = req.cookies.get("deliveryToken")?.value;

    if (!token) {
      return NextResponse.json({
        partner: null,
        message: "Not logged in",
      });
    }

    const partner = await DeliveryPartnerIsAuth(token);

    if (!partner) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    console.log("✅ Partner ID:", partner.id);

    const partnerData = await prisma.deliveryPartner.findUnique({
      where: { id: partner.id },
    });

    return NextResponse.json(
      {
        message: "Profile fetched",
        partner: partnerData,
      },
      { status: 200 }
    );

  } catch (error) {
    console.error("❌ Profile fetch error:", error);

    return NextResponse.json(
      { message: "Server error" },
      { status: 500 }
    );
  }
}
