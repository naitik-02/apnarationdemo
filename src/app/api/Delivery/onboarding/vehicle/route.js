import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(req) {
  try {
    const body = await req.json();
    const { partnerId, vehicleType } = body;

    // ---------------- VALIDATION ----------------
    if (!partnerId || !vehicleType) {
      return NextResponse.json(
        {
          success: false,
          message: "Missing required fields",
          error: {
            partnerId: partnerId ? null : "partnerId is required",
            vehicleType: vehicleType ? null : "vehicleType is required",
          },
        },
        { status: 400 }
      );
    }

    // ---------------- FIND PARTNER ----------------
    const partner = await prisma.deliveryPartner.findUnique({
      where: { id: Number(partnerId) },
    });

    if (!partner) {
      return NextResponse.json(
        {
          success: false,
          message: "Delivery partner not found",
          error: "Invalid partnerId",
        },
        { status: 404 }
      );
    }

    // ---------------- UPDATE ----------------
    const updatedPartner = await prisma.deliveryPartner.update({
      where: { id: Number(partnerId) },
      data: {
        vehicleType,
        registrationStep: 2,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "Vehicle updated successfully",
        data: {
          id: updatedPartner.id,
          vehicleType: updatedPartner.vehicleType,
          registrationStep: updatedPartner.registrationStep,
        },
      },
      { status: 200 }
    );
  } catch (err) {
    console.error("API Error:", err);

    return NextResponse.json(
      {
        success: false,
        message: "Internal server error",
        error: err.message,
      },
      { status: 500 }
    );
  }
}
