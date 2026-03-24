import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CheckAuth from "../../../../../middleware/isAuth";

export async function GET(req) {
  try {
    const token = req.cookies.get("adminToken")?.value;
    const admin = await CheckAuth(token);

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(req.url);

    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "10");
    const search = searchParams.get("search");

    const skip = (page - 1) * limit;

    const where = {};

    if (search) {
      where.OR = [
        {
          title: {
            contains: search,
            mode: "insensitive",
          },
        },
        {
          description: {
            contains: search,
            mode: "insensitive",
          },
        },
        {
          seller: {
            name: {
              contains: search,
              mode: "insensitive",
            },
          },
        },
      ];
    }

    const total = await prisma.sellerProductRequest.count({
      where,
    });

    const requests = await prisma.sellerProductRequest.findMany({
      where,
      include: {
        seller: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      skip,
      take: limit,
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json(
      {
        message: "Product requests fetched successfully",
        requests,
        pagination: {
          total,
          page,
          limit,
          totalPages: Math.ceil(total / limit),
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Fetch product requests error:", error);

    return NextResponse.json(
      { message: error.message || "Something went wrong" },
      { status: 500 }
    );
  }
}


export async function PUT(req, { params }) {
  try {
    const token = req.cookies.get("adminToken")?.value;
    const admin = await CheckAuth(token);

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const requestId = Number(params.id);

    const request = await prisma.sellerProductRequest.findUnique({
      where: { id: requestId },
    });

    if (!request) {
      return NextResponse.json(
        { message: "Request not found" },
        { status: 404 }
      );
    }

    if (request.status === "approved") {
      return NextResponse.json(
        { message: "Request already approved" },
        { status: 400 }
      );
    }

    // 1️⃣ Create Product
    const product = await prisma.product.create({
      data: {
        title: request.title,
        description: request.description,
        images: request.images,
        status: "active",
      },
    });

    // 2️⃣ Map seller with product
    await prisma.sellerProduct.create({
      data: {
        sellerId: request.sellerId,
        productId: product.id,
      },
    });

    // 3️⃣ Update request status
    await prisma.sellerProductRequest.update({
      where: { id: requestId },
      data: {
        status: "approved",
      },
    });

    return NextResponse.json(
      {
        message: "Product request approved successfully",
        product,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Approve request error:", error);

    return NextResponse.json(
      { message: error.message || "Something went wrong" },
      { status: 500 }
    );
  }
}