import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(req) {
  try {
    const formData = await req.formData();

    const name = formData.get("name")?.trim();
    const phone = formData.get("phone")?.trim();

    if (!name || !phone) {
      return NextResponse.json(
        { message: "All fields required" },
        { status: 400 }
      );
    }

    // ✅ Check existing
    const exists = await prisma.deliveryPartner.findUnique({
      where: { phone },
    });

    if (exists) {
      return NextResponse.json(
        { message: "Phone already registered" },
        { status: 409 }
      );
    }

    // ✅ Create partner
    const partner = await prisma.deliveryPartner.create({
      data: {
        name,
        phone,
        registrationStep: 1,
        isPhoneVerified: true,
      },
    });

    return NextResponse.json(
      {
        message: "Registration started, OTP sent",
        partnerId: partner.id, // ✅ Prisma uses id, not _id
      },
      { status: 201 }
    );
  } catch (err) {
    return NextResponse.json(
      { message: err.message },
      { status: 500 }
    );
  }
}
