import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CheckSellerAuth from "../../../../../middleware/sellerIsAuth";

export async function POST(req) {
  try {
    const token = req.cookies.get("sellerToken")?.value;
    const authSeller = await CheckSellerAuth(token);

    if (!authSeller) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { productIds } = body;

    if (!productIds || !Array.isArray(productIds)) {
      return NextResponse.json(
        { message: "Product IDs are required" },
        { status: 400 }
      );
    }

    const data = productIds.map((productId) => ({
      sellerId: Number(authSeller.id),
      productId: Number(productId),
    }));

    await prisma.sellerProduct.createMany({
      data,
      skipDuplicates: true,
    });

    return NextResponse.json(
      { message: "Products added successfully" },
      { status: 201 }
    );
  } catch (error) {
    console.error("Add seller products error:", error.message);

    return NextResponse.json(
      { error: error.message || "Something went wrong" },
      { status: 500 }
    );
  }
}

export async function DELETE(req) {
  try {
    const token = req.cookies.get("sellerToken")?.value;
    const authSeller = await CheckSellerAuth(token);
    if (!authSeller) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const { productId } = body;

    if (!productId) {
      return NextResponse.json(
        { message: "Product ID is required" },
        { status: 400 }
      );
    }

    await prisma.sellerProduct.deleteMany({
      where: {
        sellerId: Number(authSeller.id),
        productId: Number(productId),
      },
    });

    return NextResponse.json(
      { message: "Product removed successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Remove seller product error:", error.message);

    return NextResponse.json(
      { error: error.message || "Something went wrong" },
      { status: 500 }
    );
  }
}



export async function GET(req) {
  try {
    const token = req.cookies.get("sellerToken")?.value;
    const authSeller = await CheckSellerAuth(token);

    if (!authSeller) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = req.nextUrl;

    const search = searchParams.get("search");
    const category = searchParams.get("category");

    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");

    const skip = (page - 1) * limit;

    const where = {
      sellerId: Number(authSeller.id),
    };

    const productWhere = {};

    if (category) {
      productWhere.categoryId = Number(category);
    }

    if (search) {
      productWhere.OR = [
        { title: { contains: search, mode: "insensitive" } },
        { description: { contains: search, mode: "insensitive" } },
      ];
    }

    const total = await prisma.sellerProduct.count({
      where: {
        sellerId: Number(authSeller.id),
        product: productWhere,
      },
    });
const products = await prisma.sellerProduct.findMany({
  where: {
    sellerId: Number(authSeller.id),
    ...(Object.keys(productWhere).length && {
      product: productWhere
    })
  },
  include: {
    product: {
      include: {
        units: true,
        category: { select: { name: true } }
      }
    }
  },
  skip,
  take: limit,
  orderBy: {
    productId: "desc"
  }
});

    return NextResponse.json({
      message: "Seller products fetched",
      products,
      pagination: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error(error);

    return NextResponse.json(
      { message: error.message },
      { status: 500 }
    );
  }
}