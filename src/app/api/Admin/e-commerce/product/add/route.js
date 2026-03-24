import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CheckAuth from "../../../../../../../middleware/isAuth";
import { logActivity } from "../../../../../../utils/logActivity";

export async function POST(req) {
  try {
    const token = req.cookies.get("adminToken")?.value;
    const admin = await CheckAuth(token);

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    if (!admin.permissions.includes("manage_ecommerce_products")) {
      return NextResponse.json(
        { error: "Not authorized" },
        { status: 403 }
      );
    }

    const body = await req.json();

    // ✅ Upsert (same as findOne + update/create)
    await prisma.productSettings.upsert({
      where: { id: 1 },

      update: {
        reviews: body.reviews,
        ratings: body.ratings,
        measurementUnits: body.measurementUnits,
        inventory: body.inventory,
      },

      create: {
        id: 1,
        reviews: body.reviews,
        ratings: body.ratings,
        measurementUnits: body.measurementUnits,
        inventory: body.inventory,
      },
    });

    await logActivity(
      admin,
      "UPDATED_PRODUCT_SETTING",
      `updated product setting`
    );

    return NextResponse.json(
      { message: "Product settings saved successfully" },
      { status: 200 }
    );

  } catch (error) {
    console.error("PRODUCT SETTINGS ERROR:", error);

    return NextResponse.json(
      { error: "Failed to save settings" },
      { status: 500 }
    );
  }
}
