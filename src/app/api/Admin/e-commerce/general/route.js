import prisma from "@/lib/prisma";
import redis from "@/lib/redis";
import { NextResponse } from "next/server";

export async function GET() {
  try {
    const cacheKey = "store:settings";

    // 1️⃣ Redis check
    const cachedSettings = await redis.get(cacheKey);

    if (cachedSettings) {
      console.log("✅ Redis HIT: store settings");

      return NextResponse.json({
        settings: JSON.parse(cachedSettings),
      });
    }

    // 2️⃣ DB fetch
    const settings = await prisma.storeSettings.findUnique({
      where: { id: 1 },
    });

    if (!settings) {
      return NextResponse.json(
        {
          success: false,
          message: "No store settings found",
        },
        { status: 404 }
      );
    }

    // 3️⃣ Save to Redis
    await redis.set(
      cacheKey,
      JSON.stringify(settings),
      "EX",
      3600
    );

    console.log("❌ Redis MISS: fetched from DB");

    return NextResponse.json({ settings });

  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch store settings",
        error: error.message,
      },
      { status: 500 }
    );
  }
}
