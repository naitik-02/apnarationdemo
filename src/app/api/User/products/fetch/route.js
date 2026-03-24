import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { cookies } from "next/headers";

export async function GET(req) {
  try {
    const { searchParams } = req.nextUrl;
    const search = searchParams.get("search");

    if (!search || search.trim() === "") {
      return NextResponse.json(
        { message: "Search query is required" },
        { status: 400 },
      );
    }

    const lat = Number(req.cookies.get("lat")?.value);
    const lng = Number(req.cookies.get("lng")?.value);

    if (!lat || !lng) {
      return NextResponse.json(
        { message: "Location not found" },
        { status: 400 },
      );
    }

    const radius = 1000;
    const latRange = radius / 111;
    const lngRange = radius / 111;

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
      },
    });

    const sellerIds = sellers.map((s) => s.id);

    if (sellerIds.length === 0) {
      return NextResponse.json({
        message: "No sellers nearby",
        products: [],
        categories: [],
      });
    }

    /* ------------------ SEARCH PRODUCTS ------------------ */

    const sellerProducts = await prisma.sellerProduct.findMany({
      where: {
        sellerId: { in: sellerIds },
        product: {
          status: "active",
          title: {
            contains: search,
          },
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
            images: true,
            units: true,
          },
        },
      },
      take: 15,
      orderBy: {
        product: {
          createdAt: "desc",
        },
      },
    });

    const products = sellerProducts.map((sp) => ({
      ...sp.product,
      sellerId: sp.sellerId,
      storeName: sp.seller?.storeName,
    }));


    const categories = await prisma.category.findMany({
      where: {
        name: {
          contains: search,
        },
      },
      select: {
        id: true,
        name: true,
        slug: true,
        image: true,
      },
      take: 5,
    });

    /* ------------------ RESPONSE ------------------ */

    return NextResponse.json({
      message: "Search results fetched successfully",
      products,
      categories,
    });
  } catch (error) {
    console.error("Search API Error:", error);

    return NextResponse.json(
      { message: "Internal Server Error" },
      { status: 500 },
    );
  }
}
