import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(req) {
  try {
    const { partnerId, workType } = await req.json();

    if (!partnerId || !workType) {
      return NextResponse.json(
        { message: "partnerId and workType required" },
        { status: 400 }
      );
    }

    // -------- FIND PARTNER --------
    const partner = await prisma.deliveryPartner.findUnique({
      where: { id: Number(partnerId) },
    });

    if (!partner) {
      return NextResponse.json(
        { message: "Invalid partner" },
        { status: 404 }
      );
    }

    // -------- UPDATE --------
    await prisma.deliveryPartner.update({
      where: { id: Number(partnerId) },
      data: {
        workType, 
        registrationStep: 3,
      },
    });

    return NextResponse.json(
      { message: "Work type updated" },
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
