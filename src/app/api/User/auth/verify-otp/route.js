import prisma from "@/lib/prisma";
import jwt from "jsonwebtoken";
import { NextResponse } from "next/server";

export async function POST(req) {
  try {
    const { phone, otp } = await req.json();

    if (!phone || !otp) {
      return NextResponse.json(
        { error: "Phone and OTP are required" },
        { status: 400 }
      );
    }

    const record = await prisma.otp.findFirst({
      where: { phone, otp },
    });

    if (!record) {
      return NextResponse.json(
        { error: "Invalid OTP" },
        { status: 401 }
      );
    }

    if (record.expiresAt < new Date()) {
      await prisma.otp.deleteMany({
        where: { phone },
      });

      return NextResponse.json(
        { error: "OTP expired" },
        { status: 401 }
      );
    }

    await prisma.otp.deleteMany({
      where: { phone },
    });

    let user = await prisma.customer.findUnique({
      where: { phone },
    });

    if (!user) {
      user = await prisma.customer.create({
        data: { phone },
      });
    }

    const token = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SEC,
      { expiresIn: "7d" }
    );

    const response = NextResponse.json(
      {
        message: "OTP verified successfully",
        user: {
          id: user.id,
          phone: user.phone,
          role: user.role,
        },
      },
      { status: 200 }
    );

    response.cookies.set({
      name: "token",
      value: token,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;

  } catch (error) {
    console.error("OTP Verification Error:", error);

    return NextResponse.json(
      { error: "Something went wrong, please try again later." },
      { status: 500 }
    );
  }
}
