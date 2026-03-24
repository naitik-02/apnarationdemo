import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CheckAuth from "../../../../../../middleware/isAuth";

export async function GET(req) {
  try {
    const token = req.cookies.get("adminToken")?.value;
    const admin = await CheckAuth(token);

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const [adminNotifications, customerNotifications] =
      await Promise.all([
        prisma.adminNotification.findMany(),
        prisma.customerNotification.findMany(),
      ]);

    return NextResponse.json({
      adminNotifications,
      customerNotifications,
    });

  } catch (err) {
    console.error("GET ALL NOTIFICATIONS ERROR:", err);

    return NextResponse.json(
      { error: err.message },
      { status: 500 }
    );
  }
}
