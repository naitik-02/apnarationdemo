import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CheckAuth from "../../../../../../../middleware/isAuth";
import { logActivity } from "../../../../../../utils/logActivity";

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

    if (!admin.permissions.includes("manage_payments")) {
      return NextResponse.json(
        { error: "Not authorized" },
        { status: 403 }
      );
    }

    const data = await req.json();

    // ✅ Upsert (same as findOne + update/create)
    const settings = await prisma.paymentSettings.upsert({
      where: { id: 1 },

      update: {
        cod: data.cod,
        check: data.check,
        bankTransfer: data.bankTransfer,
      },

      create: {
        id: 1,
        cod: data.cod,
        check: data.check,
        bankTransfer: data.bankTransfer,
      },
    });

    await logActivity(
      admin,
      "UPDATED_PAYMENT_SETTING",
      `update payment setting`
    );

    return NextResponse.json({
      success: true,
      settings,
    });

  } catch (error) {
    console.error("PAYMENT SETTINGS ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: error.message,
      },
      { status: 500 }
    );
  }
}
