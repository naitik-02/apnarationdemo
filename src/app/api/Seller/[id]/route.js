import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CheckAuth from "../../../../../middleware/isAuth";

export async function GET(req, { params }) {
  try {
    const token = req.cookies.get("adminToken")?.value;
    const admin = await CheckAuth(token);

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const seller = await prisma.seller.findUnique({
      where: { id: Number(params.id) },
    });

    if (!seller) {
      return NextResponse.json(
        { error: "Seller not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { seller },
      { status: 200 }
    );
  } catch (error) {
    console.error("Get seller error:", error);
    return NextResponse.json(
      { message: error.message },
      { status: 500 }
    );
  }
}
