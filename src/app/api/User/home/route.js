import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(req) {
  try {
    const sliders = await prisma.heroSection.findMany({
      include: {
        category: {
          select: {
            id: true,
            name: true,
            slug: true,
            image: true,
          },
        },
      },
      orderBy: { order: "asc" },
    });

    const categoriesDoc = await prisma.topCategory.findFirst({
      orderBy: { createdAt: "desc" },
      include: {
        categories: {
          orderBy: {
            categoryId: "asc",
          },
          include: {
            category: {
              select: {
                id: true,
                name: true,
                slug: true,
                image: true,
              },
            },
          },
        },
      },
    });

    const topCategories =
      categoriesDoc?.categories?.map((c) => c.category) || [];

    const categoriesForProducts = topCategories.slice(0, 6);

    const body = await req.json();
    const { radius, latitude, longitude } = body;
    const lat = parseFloat(latitude);
    const lng = parseFloat(longitude);

    if (!lat || !lng) {
      return NextResponse.json({
        sliders,
        categories: topCategories,
        sellers: [],
        catOneProducts: [],
        catTwoProducts: [],
        catThreeProducts: [],
        catFourProducts: [],
        catFiveProducts: [],
        catSixProducts: [],
      });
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
          distance_km: Math.round(distance * 100) / 100,
        };
      })
      .filter((s) => s.distance_km <= maxDistanceKm)
      .sort((a, b) => a.distance_km - b.distance_km)
      .slice(0, 50)
      .sort(() => Math.random() - 0.5)
      .slice(0, 15);

    const sellerIds = nearby.map((s) => s.id);

    const sellerProducts = await prisma.sellerProduct.findMany({
      where: {
        sellerId: {
          in: sellerIds,
        },
      },
      select: {
        sellerId: true,
        seller: {
          select: {
            storeName: true,
            
          },
        },
        product: {
          select: {
            id: true,
            title: true,
            slug: true,
            stock: true,
            deliveryTime: true,
            images: true,
            categoryId: true,
            units: true,
          },
        },
      },
    });

    const grouped = {};

    sellerProducts.forEach((sp) => {
      const catId = sp.product.categoryId;
      const productId = sp.product.id;

      if (!grouped[catId]) grouped[catId] = {};
      if (!grouped[catId][productId]) grouped[catId][productId] = [];

      grouped[catId][productId].push({
        ...sp.product,
        sellerId: sp.sellerId,
        storeName: sp.seller?.storeName
          ? sp.seller.storeName.charAt(0).toUpperCase() +
            sp.seller.storeName.slice(1)
          : "",
      });
    });

    const productsByCategory = {};

    Object.keys(grouped).forEach((catId) => {
      productsByCategory[catId] = Object.values(grouped[catId])
        .map((variants) => {
          const randomIndex = Math.floor(
            Math.random() * variants.length
          );
          return variants[randomIndex];
        })
        .slice(0, 15);
    });

    const categoryProducts = categoriesForProducts.map((cat) => {
      return productsByCategory[cat.id] || [];
    });

    return NextResponse.json({
      sliders,
      sellers: nearby,
      categories: topCategories,
      catOneProducts: categoryProducts[0] || [],
      catTwoProducts: categoryProducts[1] || [],
      catThreeProducts: categoryProducts[2] || [],
      catFourProducts: categoryProducts[3] || [],
      catFiveProducts: categoryProducts[4] || [],
      catSixProducts: categoryProducts[5] || [],
    });
  } catch (error) {
    console.error("HOME API ERROR:", error);

    return NextResponse.json(
      { message: "Failed to fetch home data" },
      { status: 500 }
    );
  }
}

export const revalidate = 60;