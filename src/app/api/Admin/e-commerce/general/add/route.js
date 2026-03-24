import prisma from "../../../../../../lib/prisma";
import CheckAuth from "../../../../../../../middleware/isAuth";
import { logActivity } from "../../../../../../utils/logActivity";
import redis from "../../../../../../lib/redis";
import { NextResponse } from "next/server";

export async function PUT(req) {
  try {
    const token = req.cookies.get("adminToken")?.value;
    const admin = await CheckAuth(token);

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    if (!admin.permissions.includes("manage_ecommerce_general")) {
      return NextResponse.json(
        { error: "Not authorized" },
        { status: 403 }
      );
    }

    const body = await req.json();

    const settings = await prisma.storeSettings.upsert({
      where: { id: 1 }, // single global row

      update: {
        addressLine1: body.storeAddress?.addressLine1,
        city: body.storeAddress?.city,
        postcode: body.storeAddress?.postcode,
        country: body.storeAddress?.country,
        state: body.storeAddress?.state,

        sellingCountries: body.sellingCountries || [],

        shippingEnabled: body.shippingEnabled,

        currency: body.currency,
        currencyPosition: body.currencyPosition,
        numberOfDecimals: body.numberOfDecimals,
      },

      create: {
        id: 1,

        addressLine1: body.storeAddress?.addressLine1,
        city: body.storeAddress?.city,
        postcode: body.storeAddress?.postcode,
        country: body.storeAddress?.country,
        state: body.storeAddress?.state,

        sellingCountries: body.sellingCountries || [],

        shippingEnabled: body.shippingEnabled ?? true,

        currency: body.currency || "INR",
        currencyPosition: body.currencyPosition || "left",
        numberOfDecimals: body.numberOfDecimals || 2,
      },
    });

    // ✅ Redis cache
    const cacheKey = "store:settings";
    await redis.set(cacheKey, JSON.stringify(settings), "EX", 3600);

    await logActivity(
      admin,
      "UPDATE_GENERAL-SETTING",
      `updated general setting`
    );

    return NextResponse.json({
      success: true,
      message: "Store settings saved successfully",
      settings,
    });

  } catch (error) {
    return NextResponse.json(
      {
        success: false,
        message: "Failed to save store settings",
        error: error.message,
      },
      { status: 500 }
    );
  }
}
