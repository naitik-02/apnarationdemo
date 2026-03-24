import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(req) {
  try {
    const { phone } = await req.json();

    if (!phone) {
      return NextResponse.json({ error: "Phone is required" }, { status: 400 });
    }

    const isSeller = await prisma.seller.findUnique({
      where: { phone },
    });

    if (!isSeller) {
      return NextResponse.json({ error: "Invalid phone" }, { status: 404 });
    }

    const otp = Math.floor(100000 + Math.random() * 900000).toString();

    const expiresAt = new Date(Date.now() + 5 * 60 * 1000);

    await prisma.otp.create({
      data: {
        phone,
        otp,
        expiresAt,
      },
    });

    console.log(`Generated OTP for seller ${phone}: ${otp}`);

    return NextResponse.json(
      {
        message: "OTP sent successfully to seller",
        otp: otp,
      },
      { status: 200 },
    );
  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
