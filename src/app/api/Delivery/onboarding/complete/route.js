import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(req) {
  try {
    const { partnerId } = await req.json();

    if (!partnerId) {
      return NextResponse.json(
        { message: "partnerId required" },
        { status: 400 }
      );
    }

    await prisma.deliveryPartner.update({
      where: { id: Number(partnerId) },
      data: {
        registrationComplete: true,
        status: "under_review", 
      },
    });

    return NextResponse.json(
      { message: "Onboarding completed" },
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
