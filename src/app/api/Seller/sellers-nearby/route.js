import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CustomerIsAuth from "../../../../../middleware/customerIsAuth";

export async function POST(req) {
  try {
    const token = req.cookies.get("token")?.value;
    const user = await CustomerIsAuth(token);

    if (!user) {
      return NextResponse.json(
        { success: false, message: "Unauthorized" },
        { status: 401 },
      );
    }

    const body = await req.json();
    const { latitude, longitude, radius } = body;

    const lat = Number(latitude);
    const lng = Number(longitude);

    if (latitude == null || longitude == null || isNaN(lat) || isNaN(lng)) {
      return NextResponse.json(
        { error: "Valid latitude & longitude required" },
        { status: 400 },
      );
    }

    const maxDistanceKm = radius ?? 2;

    const latRange = maxDistanceKm / 111;
    const lngRange = maxDistanceKm / 111;

    const sellers = await prisma.seller.findMany({
      where: {
        kycStatus: "verified",
        storeStatus: "open",
        latitude: {
          gte: lat - latRange,
          lte: lat + latRange,
        },
        longitude: {
          gte: lng - lngRange,
          lte: lng + lngRange,
        },
      },
      select: {
        id: true,
        storeName: true,
        latitude: true,
        longitude: true,
      },
    });

    const toRad = (val) => (val * Math.PI) / 180;
    const nearby = sellers
      .map((s) => {
        const R = 6371;

        const dLat = toRad(s.latitude - lat);
        const dLon = toRad(s.longitude - lng);

        const a =
          Math.sin(dLat / 2) ** 2 +
          Math.cos(toRad(lat)) *
            Math.cos(toRad(s.latitude)) *
            Math.sin(dLon / 2) ** 2;

        const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
        const distance = R * c;

        return {
          id: s.id,
          storeName: s.storeName,
          distance_km: Math.round(distance * 100) / 100,
        };
      })
      .filter((s) => s.distance_km <= maxDistanceKm)
      .sort((a, b) => a.distance_km - b.distance_km);

    return NextResponse.json({
      success: true,
      sellers: nearby,
    });
  } catch (error) {
    console.error("❌ Server error:", error);

    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
