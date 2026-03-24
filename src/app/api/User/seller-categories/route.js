import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req) {
  try {
    const { searchParams } = req.nextUrl;
    const sellerId = Number(searchParams.get("shop"));

    if (!sellerId) {
      return NextResponse.json({ message: "Seller id missing" }, { status: 400 });
    }

    const distinctCategories = await prisma.sellerProduct.findMany({
      where: {
        sellerId,
        product: { status: "active" },
      },
      select: {
        product: {
          select: {
            category: {
              select: { id: true, name: true, slug: true, image:true },
            },
          },
        },
      },
      distinct: ["productId"],
    });

    const seen = new Set();
    const categories = [];
    distinctCategories.forEach(({ product }) => {
      if (product.category && !seen.has(product.category.id)) {
        seen.add(product.category.id);
        categories.push(product.category);
      }
    });

    return NextResponse.json({ categories });
  } catch (error) {
    console.error("Seller categories fetch error:", error);
    return NextResponse.json(
      { message: error.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}