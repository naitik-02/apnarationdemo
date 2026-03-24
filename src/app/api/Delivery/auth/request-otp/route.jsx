import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(req) {
  try {
    const { phone } = await req.json();

    if (!phone) {
      return NextResponse.json({ error: "Phone is required" }, { status: 400 });
    }

    const partner = await prisma.deliveryPartner.findUnique({
      where: { phone },
    });

    if (!partner) {
      return NextResponse.json({ error: "Invalid phone" }, { status: 404 });
    }

    // ✅ Generate OTP
    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    // ✅ Expiry: 5 minutes
    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    // ✅ Save OTP
    await prisma.otp.create({
      data: {
        phone,
        otp,
        expiresAt,
      },
    });

    return NextResponse.json(
      {
        message: "OTP sent successfully",
        otp,
        partnerId: partner.id,
      },
      { status: 200 },
    );
  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
