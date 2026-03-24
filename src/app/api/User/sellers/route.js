import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { cookies } from "next/headers";

export async function POST(req) {
  try {
    const cookieStore = await cookies();

    const lat = Number(cookieStore.get("lat")?.value);
    const lng = Number(cookieStore.get("lng")?.value);

    // ✅ radius from body
    const body = await req.json();
    const radius = Number(body?.radius) || 2;

    if (!lat || !lng) {
      return NextResponse.json({ sellers: [] });
    }

    const maxDistanceKm = radius;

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
        slug: true,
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
          slug:s.slug,
          distance_km: distance,
        };
      })
      .filter((s) => s.distance_km <= maxDistanceKm)
      .sort((a, b) => a.distance_km - b.distance_km)
      .slice(0, 20);

    return NextResponse.json({
      sellers: nearby.map((s) => ({
        id: s.id,
        storeName: s.storeName,
        slug: s.slug,
      })),
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ sellers: [] });
  }
}
