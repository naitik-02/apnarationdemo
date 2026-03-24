import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req, { params }) {
  try {
    const { id } = await params;

    const partner = await prisma.deliveryPartner.findUnique({
      where: { id: Number(id) },
    });

    if (!partner) {
      return NextResponse.json(
        { message: "Partner not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { message: "Partner fetched", partner },
      { status: 200 }
    );
  } catch (err) {
    console.error("Fetch partner error:", err);

    return NextResponse.json(
      { message: "Server error", error: err.message },
      { status: 500 }
    );
  }
}
