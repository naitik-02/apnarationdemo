import prisma from "@/lib/prisma";
import { NextResponse } from "next/server";
import CheckAuth from "../../../../../../../middleware/isAuth";

export async function GET(req, { params }) {
  try {
    const token = req.cookies.get("adminToken")?.value;
    console.log("token", token);
    const admin = await CheckAuth(token);

    if (!admin) {
      return NextResponse.json(
        {
          message: "unauthorized",
        },
        { status: 401 },
      );
    }

    const { slug } = await params;
    const product = await prisma.product.findUnique({
      where: {
        slug: slug,
      },
      include: {
        units: true,
        category: true,
      },
    });

    if (!product) {
      return NextResponse.json(
        { message: "Product not found" },
        { status: 404 },
      );
    }

    return NextResponse.json(
      {
        product,
      },
      { status: 200 },
    );
  } catch (error) {
    return NextResponse.json(
      {
        message: error.message,
      },
      { status: 500 },
    );
  }
}
