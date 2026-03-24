import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CheckAuth from "../../../../../../../../middleware/isAuth";
import { logActivity } from "../../../../../../../utils/logActivity";

const adminTypes = [
  "newOrder",
  "canceledOrder",
  "failedOrder",
  "refundedOrder",
];

const customerTypes = [
  "processingOrder",
  "completedOrder",
  "customerOnHoldOrder",
  "customerProcessingOrder",
  "customerCompletedOrder",
  "customerInvoice",
  "customerNote",
  "customerResetPassword",
  "customerNewAccount",
];

export async function PUT(req, { params }) {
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

    const type = params.type;
    const data = await req.json();

    let result;

    // ✅ Admin notifications
    if (adminTypes.includes(type)) {
      result = await prisma.adminNotification.upsert({
        where: { type },

        update: {
          data,
        },

        create: {
          type,
          data,
        },
      });

    // ✅ Customer notifications
    } else if (customerTypes.includes(type)) {
      result = await prisma.customerNotification.upsert({
        where: { type },

        update: {
          data,
        },

        create: {
          type,
          data,
        },
      });

    } else {
      return NextResponse.json(
        { error: "Invalid notification type" },
        { status: 400 }
      );
    }

    await logActivity(admin, "UPDATE_EMAIL", `updated email`);

    return NextResponse.json(result);

  } catch (err) {
    console.error("EMAIL SETTINGS ERROR:", err);

    return NextResponse.json(
      { error: err.message },
      { status: 500 }
    );
  }
}
