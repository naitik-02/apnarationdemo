import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const settings = await prisma.paymentSettings.findUnique({
      where: { id: 1 },
    });

    return NextResponse.json({
      success: true,
      settings,
    });
  } catch (error) {
    console.error("GET PAYMENT SETTINGS ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: error.message,
      },
      { status: 500 },
    );
  }
}
