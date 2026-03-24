import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CheckAuth from "../../../../../../../../middleware/isAuth";
import { logActivity } from "../../../../../../../utils/logActivity";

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

    if (!admin.permissions.includes("manage_email_settings")) {
      return NextResponse.json(
        { error: "Not authorized" },
        { status: 403 }
      );
    }

    const body = await req.json();

    // ✅ Upsert single settings row
    const updated = await prisma.emailGeneralSettings.upsert({
      where: { id: 1 },

      update: {
        fromName: body.fromName,
        fromAddress: body.fromAddress,
        emailFooterText: body.emailFooterText,
      },

      create: {
        id: 1,
        fromName: body.fromName || "",
        fromAddress: body.fromAddress || "",
        emailFooterText: body.emailFooterText || "",
      },
    });

    await logActivity(admin, "SETTING_UPDATED", `setting updated`);

    return NextResponse.json(updated);

  } catch (err) {
    console.error("EMAIL GENERAL SETTINGS ERROR:", err);

    return NextResponse.json(
      { error: err.message },
      { status: 500 }
    );
  }
}
