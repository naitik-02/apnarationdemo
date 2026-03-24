import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const settings = await prisma.storeVisibility.findUnique({
      where: { id: 1 },
    });

    if (!settings) {
      return NextResponse.json({
        success: true,
        settings: null,
      });
    }

    // ✅ Convert enum back for frontend
    const formatted = {
      ...settings,
      mode:
        settings.mode === "coming_soon"
          ? "coming-soon"
          : "live",
    };

    return NextResponse.json({
      success: true,
      settings: formatted,
    });

  } catch (error) {
    console.error("GET VISIBILITY ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: error.message,
      },
      { status: 500 }
    );
  }
}
