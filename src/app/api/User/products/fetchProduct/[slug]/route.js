import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req, { params }) {
  try {
    const { slug } = await params;
    const sellerId = req.nextUrl.searchParams.get("shop");

    const sellerProduct = await prisma.sellerProduct.findFirst({
      where: {
        sellerId: Number(sellerId),
        product: {
          slug: slug,
        },
      },
      include: {
        product: {
          include: {
            units: true,
            category: true,
            subcategory: true,
            brand: true,
          },
        },
        seller: {
          select: {
            id: true,
            storeName: true,
          },
        },
      },
    });

    if (!sellerProduct) {
      return NextResponse.json(
        { message: "Product not found" },
        { status: 404 },
      );
    }

    const product = sellerProduct.product;

    const similarProducts = await prisma.sellerProduct.findMany({
      where: {
        sellerId: Number(sellerId),
        product: {
          status: "active",
          id: { not: product.id },

          OR: [
            { subcategoryId: product.subcategoryId },
            { categoryId: product.categoryId },
          ],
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
          include: {
            units: {
              orderBy: { finalPrice: "asc" },
              take: 1,
            },
            category: true,
            subcategory: true,
            brand: true,
          },
        },
      },

      take: 10,
    });

    const formattedSimilarProducts = similarProducts.map((sp) => ({
      ...sp.product,
      sellerId: sp.sellerId,
      storeName: sp.seller?.storeName,
    }));

    return NextResponse.json(
      {
        message: "Product fetched successfully",
        product: {
          ...product,
          sellerId: Number(sellerId),
        },
        seller: sellerProduct.seller,
        similarProducts: formattedSimilarProducts,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Error fetching product:", error);

    return NextResponse.json(
      { message: error.message || "Internal Server Error" },
      { status: 500 },
    );
  }
}
