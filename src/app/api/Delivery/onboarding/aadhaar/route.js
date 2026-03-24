import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(req) {
  try {
    const { partnerId, aadharNumber } = await req.json();

    if (!partnerId || !aadharNumber) {
      return NextResponse.json(
        { message: "partnerId and aadharNumber required" },
        { status: 400 }
      );
    }

    await prisma.deliveryPartner.update({
      where: { id: Number(partnerId) },
      data: {
        aadharNumber,
        aadharVerified: true,
        registrationStep: 5,
      },
    });

    return NextResponse.json(
      { message: "Aadhar verified" },
      { status: 200 }
    );
  } catch (err) {
    console.error(err);

    return NextResponse.json(
      { message: "Server error", error: err.message },
      { status: 500 }
    );
  }
}
