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

    const record = await prisma.otp.findFirst({
      where: { phone, otp },
    });

    if (!record || record.expiresAt < new Date()) {
      return NextResponse.json(
        { error: "Invalid or expired OTP" },
        { status: 401 }
      );
    }

    await prisma.otp.deleteMany({
      where: { phone },
    });

    const seller = await prisma.seller.findUnique({
      where: { phone },
    });

    if (!seller) {
      return NextResponse.json(
        { error: "Seller not found. Please register first." },
        { status: 404 }
      );
    }

    const token = jwt.sign(
      { sellerId: seller.id },
      process.env.JWT_SEC,
      { expiresIn: "7d" }
    );

    const response = NextResponse.json(
      {
        message: "Seller OTP verified successfully",
        seller: {
          id: seller.id,
          name: seller.name,
          phone: seller.phone,
          email: seller.email,
        },
      },
      { status: 200 }
    );

    response.cookies.set("sellerToken", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    console.error("Seller OTP Verification Error:", error);
    return NextResponse.json(
      { error: "Something went wrong, please try again later." },
      { status: 500 }
    );
  }
}
