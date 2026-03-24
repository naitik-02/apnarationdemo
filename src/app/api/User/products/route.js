import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req) {
  try {
    const { searchParams } = req.nextUrl;

    const categoryParam = searchParams.get("category");
    const subcategoryParam = searchParams.get("subcategory");
    const brandParam = searchParams.get("brand");
    const status = searchParams.get("status");
    const search = searchParams.get("search");

    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");

    const skip = (page - 1) * limit;

    const where = {};

    if (categoryParam) {
      if (!isNaN(categoryParam)) {
        where.categoryId = Number(categoryParam);
      } else {
        const cat = await prisma.category.findUnique({
          where: { slug: categoryParam },
        });

        if (!cat) {
          return NextResponse.json({
            message: "Category not found",
            products: [],
            pagination: { totalProducts: 0, currentPage: page, limit, totalPages: 0 },
          });
        }

        where.categoryId = cat.id;
      }
    }

    if (subcategoryParam) {
      if (!isNaN(subcategoryParam)) {
        where.subcategoryId = Number(subcategoryParam);
      } else {
        const sub = await prisma.subcategory.findUnique({
          where: { slug: subcategoryParam },
        });

        if (!sub) {
          return NextResponse.json({
            message: "Subcategory not found",
            products: [],
            pagination: { totalProducts: 0, currentPage: page, limit, totalPages: 0 },
          });
        }

        where.subcategoryId = sub.id;
      }
    }

    if (brandParam) {
      if (!isNaN(brandParam)) {
        where.brandId = Number(brandParam);
      } else {
        const brand = await prisma.brand.findUnique({
          where: { slug: brandParam },
        });

        if (!brand) {
          return NextResponse.json({
            message: "Brand not found",
            products: [],
            pagination: { totalProducts: 0, currentPage: page, limit, totalPages: 0 },
          });
        }

        where.brandId = brand.id;
      }
    }

    where.status = status || "active";

  if (search) {
  where.OR = [
    { title: { contains: search } },
    { description: { contains: search } },
  ];
}

    const total = await prisma.product.count({ where });

    const products = await prisma.product.findMany({
      where,
      include: {
        units: true,
        category: { select: { id: true, name: true, slug: true } },
        subcategory: { select: { id: true, name: true, slug: true } },
        brand: { select: { id: true, name: true, slug: true } },
      },
      skip,
      take: limit,
      orderBy: { createdAt: "desc" },
    });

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
    console.error("Product fetch error:", error);

    return NextResponse.json(
      { message: error.message || "Internal Server Error" },
      { status: 500 }
    );
  }
}
