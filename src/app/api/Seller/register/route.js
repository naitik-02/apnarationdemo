import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function POST(req) {
  try {
    const body = await req.json();
    const { name, email, phone, storeName, storeAddress } = body;

    if (!name || !email || !phone || !storeAddress || !storeName) {
      return NextResponse.json(
        { error: "Name, email and phone are required" },
        { status: 400 },
      );
    }

    const sellerSlug = storeName
      .toLowerCase()
      .trim()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "");

    const newSeller = await prisma.seller.create({
      data: {
        name,
        slug: sellerSlug,
        email,
        phone,
        storeName,
        storeAddress,
      },
    });

    return NextResponse.json(
      {
        message: "Seller created successfully",
        seller: newSeller,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error("Seller creation error:", error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
