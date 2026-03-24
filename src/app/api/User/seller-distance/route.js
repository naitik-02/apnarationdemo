import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";


function haversineDistance(lat1, lng1, lat2, lng2) {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLng = ((lng2 - lng1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLng / 2) ** 2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
}

export async function GET(req) {
  try {
    const { searchParams } = new URL(req.url);

    const userLat = parseFloat(searchParams.get("lat"));
    const userLng = parseFloat(searchParams.get("lng"));
    const idsParam = searchParams.get("ids");

    if (!idsParam || isNaN(userLat) || isNaN(userLng)) {
      return NextResponse.json(
        { message: "lat, lng aur ids required hain" },
        { status: 400 }
      );
    }

    const ids = idsParam
      .split(",")
      .map((id) => Number(id.trim()))
      .filter((id) => !isNaN(id));

    if (ids.length === 0) {
      return NextResponse.json({ distances: {} });
    }

    const sellers = await prisma.seller.findMany({
      where: { id: { in: ids } },
      select: { id: true, latitude: true, longitude: true },
    });

    // { "1": 2.4, "2": 5.1 } format
    const distances = sellers.reduce((acc, seller) => {
      if (seller.latitude != null && seller.longitude != null) {
        const d = haversineDistance(userLat, userLng, seller.latitude, seller.longitude);
        acc[String(seller.id)] = Math.round(d * 10) / 10;
      } else {
        acc[String(seller.id)] = null;
      }
      return acc;
    }, {});

    return NextResponse.json({ distances });
  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}