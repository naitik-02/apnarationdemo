import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req, { params }) {
  try {
    const { slug } =  await params;
    const { searchParams } = req.nextUrl;

    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const skip = (page - 1) * limit;

    const lat = Number(req.cookies.get("lat")?.value);
    const lng = Number(req.cookies.get("lng")?.value);

    if (!lat || !lng) {
      return NextResponse.json(
        { message: "Location not found" },
        { status: 400 }
      );
    }

    // 📂 Get category
    const category = await prisma.category.findUnique({
      where: { slug },
    });

    if (!category) {
      return NextResponse.json({
        message: "Category not found",
        products: [],
        pagination: {
          totalProducts: 0,
          currentPage: page,
          limit,
          totalPages: 0,
        },
      });
    }

    // 📂 Get subcategory (optional)
    const subcategorySlug = searchParams.get("subcategory");

    let subcategory = null;

    if (subcategorySlug && subcategorySlug !== "all") {
      subcategory = await prisma.subcategory.findUnique({
        where: { slug: subcategorySlug },
      });
    }

    // 📍 Nearby sellers logic
    const radius = 1000; // 1km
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
      select: { id: true },
    });

    const sellerIds = sellers.map((s) => s.id);

    if (sellerIds.length === 0) {
      return NextResponse.json({
        message: "No sellers nearby",
        products: [],
        pagination: {
          totalProducts: 0,
          currentPage: page,
          limit,
          totalPages: 0,
        },
      });
    }

    // 🧠 Dynamic WHERE condition
    const where = {
      sellerId: { in: sellerIds },
      product: {
        categoryId: category.id,
        status: "active",
        ...(subcategory && { subcategoryId: subcategory.id }),
      },
    };

    // 🔢 Total count
    const total = await prisma.sellerProduct.count({ where });

    // 📦 Fetch products
    const sellerProducts = await prisma.sellerProduct.findMany({
      where,
      select: {
        sellerId: true,
        seller: {
          select: {
            storeName: true,
          },
        },
        product: {
          include: {
            units: true,
            category: { select: { id: true, name: true, slug: true } },
            subcategory: { select: { id: true, name: true, slug: true } },
            brand: { select: { id: true, name: true, slug: true } },
          },
        },
      },
      skip,
      take: limit,
      orderBy: {
        product: {
          createdAt: "desc",
        },
      },
    });

    // 🔄 Format response
    const products = sellerProducts.map((sp) => ({
      ...sp.product,
      sellerId: sp.sellerId,
      storeName: sp.seller?.storeName,
    }));

    return NextResponse.json({
      message: "Products fetched successfully",
      products,
      pagination: {
        totalProducts: total,
        currentPage: page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Category/Subcategory products fetch error:", error);

    return NextResponse.json(
      { message: error.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}