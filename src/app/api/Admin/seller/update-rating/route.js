import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CheckAuth from "../../../../../../middleware/isAuth";
import { logActivity } from "../../../../../utils/logActivity";

export async function POST(req) {
  try {
    const token = req.cookies.get("adminToken")?.value;
    const admin = await CheckAuth(token);

    if (!admin) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();
    const { sellerId, rating } = body;

    if (!sellerId || rating === undefined) {
      return NextResponse.json(
        { message: "sellerId and rating are required" },
        { status: 400 }
      );
    }

    const numericRating = Number(rating);

    if (isNaN(numericRating)) {
      return NextResponse.json(
        { message: "Invalid rating" },
        { status: 400 }
      );
    }

    if (numericRating < 1 || numericRating > 5) {
      return NextResponse.json(
        { message: "Rating must be between 1 and 5" },
        { status: 400 }
      );
    }

    const seller = await prisma.seller.findUnique({
      where: { id: Number(sellerId) },
    });

    if (!seller) {
      return NextResponse.json(
        { message: "Seller not found" },
        { status: 404 }
      );
    }

  const newRating = Number(rating); 

const updatedSeller = await prisma.seller.update({
  where: { id: Number(sellerId) },
  data: {
    rating: newRating,
  },
});

    return NextResponse.json(
      {
        message: "Rating added successfully",
        data: updatedSeller,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Seller Rating Error:", error);

    return NextResponse.json(
      { message: error.message || "Something went wrong" },
      { status: 500 }
    );
  }
}