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

    if (!admin.permissions.includes("manage_visibility")) {
      return NextResponse.json(
        { error: "Not authorized" },
        { status: 403 }
      );
    }

    const data = await req.json();

    // ✅ Convert for Prisma enum
    const prismaMode =
      data.mode === "coming-soon" ? "coming_soon" : "live";

    // ✅ Upsert
    const settings = await prisma.storeVisibility.upsert({
      where: { id: 1 },

      update: {
        mode: prismaMode,
      },

      create: {
        id: 1,
        mode: prismaMode,
      },
    });

    await logActivity(
      admin,
      "UPDATED_VISIBILITY_SETTING",
      `updated visibility setting`
    );

    return NextResponse.json({
      success: true,
      settings: {
        ...settings,
        mode:
          settings.mode === "coming_soon"
            ? "coming-soon"
            : "live",
      },
    });

  } catch (error) {
    console.error("VISIBILITY ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: error.message,
      },
      { status: 500 }
    );
  }
}
