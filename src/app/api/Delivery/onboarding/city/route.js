import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(req) {
  try {
    const { partnerId, state, district, postoffice, pincode } =
      await req.json();

    if (!partnerId) {
      return NextResponse.json(
        { message: "partnerId required" },
        { status: 400 }
      );
    }

    const updatedPartner = await prisma.deliveryPartner.update({
      where: { id: Number(partnerId) },
      data: {
        state,
        district,
        postoffice,
        pincode,
        registrationStep: 4,
      },
    });

    return NextResponse.json(
      { message: "Location updated", data: updatedPartner },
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
