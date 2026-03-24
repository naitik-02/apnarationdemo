import prisma from "@/lib/prisma";
import jwt from "jsonwebtoken";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const { phone, otp } = await req.json();

    if (!phone || !otp) {
      return NextResponse.json(
        { error: "Phone and OTP required" },
        { status: 400 }
      );
    }

    // ✅ Check OTP record
    const record = await prisma.otp.findFirst({
      where: { phone, otp },
    });

    if (!record || record.expiresAt < new Date()) {
      return NextResponse.json(
        { error: "Invalid or expired OTP" },
        { status: 401 }
      );
    }

    // ✅ Delete OTP after verification
    await prisma.otp.deleteMany({
      where: { phone },
    });

    // ✅ Check if partner exists
    const partner = await prisma.deliveryPartner.findUnique({
      where: { phone },
    });

    if (!partner) {
      return NextResponse.json(
        { error: "Delivery partner not found. Please register first." },
        { status: 404 }
      );
    }

    // ✅ Create token
    const token = jwt.sign(
      { userId: partner.id },
      process.env.JWT_SEC,
      { expiresIn: "7d" }
    );

    const response = NextResponse.json(
      {
        message: "OTP verified successfully",
        partner,
      },
      { status: 200 }
    );

    response.cookies.set("deliveryToken", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    console.error("Delivery Partner OTP Verification Error:", error);
    return NextResponse.json(
      { error: "Something went wrong, please try again later." },
      { status: 500 }
    );
  }
}
