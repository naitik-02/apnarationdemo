import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req, { params }) {
  try {
    const { slug } = await params;

    const { searchParams } = req.nextUrl;

    const sellerSlug = searchParams.get("shop");
    const page = Math.max(1, parseInt(searchParams.get("page") || "1"));
    const limit = Math.max(1, parseInt(searchParams.get("limit") || "12"));

    const skip = (page - 1) * limit;

    // ✅ Validate sellerSlug
    if (!sellerSlug) {
      return NextResponse.json(
        { message: "Seller slug missing" },
        { status: 400 }
      );
    }

    // ✅ Find seller by slug
    const seller = await prisma.seller.findUnique({
      where: { slug: sellerSlug },
    });

    if (!seller) {
      return NextResponse.json(
        { message: "Seller not found" },
        { status: 404 }
      );
    }

    // ✅ Base where (use seller.id)
    let where = {
      sellerId: seller.id,
      product: {
        is: {
          status: "active",
        },
      },
    };

    // ✅ Category filter
    if (slug !== "all") {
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

      where = {
        ...where,
        product: {
          is: {
            status: "active",
            categoryId: category.id,
          },
        },
      };
    }

    // ✅ Count total
    const total = await prisma.sellerProduct.count({
      where,
    });

    // ✅ Fetch products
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
            category: {
              select: { id: true, name: true, slug: true },
            },
            subcategory: {
              select: {
                id: true,
                name: true,
                slug: true,
                description: true,
              },
            },
            brand: {
              select: { id: true, name: true, slug: true },
            },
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

    // ✅ Flatten response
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
    console.error("Seller products fetch error:", error);

    return NextResponse.json(
      { message: error.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}