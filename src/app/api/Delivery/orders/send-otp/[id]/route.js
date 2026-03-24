import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import DeliveryPartnerAuth from "../../../../../../../middleware/deliveryPatnerAuth";

const generateOtp = () =>
  Math.floor(100000 + Math.random() * 900000).toString();

export async function PATCH(req, { params }) {
  try {
    console.log("➡️ Generate delivery OTP");

    const token = req.cookies.get("deliveryToken")?.value;
    const partner = await DeliveryPartnerAuth(token);

    if (!partner) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }


    const {id} = await params ;
    const orderId = Number(id);

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      select: {
        id: true,
        orderStatus: true,
        deliveryPartnerId: true,
      },
    });

    if (!order) {
      return NextResponse.json(
        { message: "Order not found" },
        { status: 404 }
      );
    }

    if (order.orderStatus !== "out_for_delivery") {
      return NextResponse.json(
        { message: "OTP allowed only for out for delivery orders" },
        { status: 400 }
      );
    }

    if (order.deliveryPartnerId !== partner.id) {
      return NextResponse.json(
        { message: "Not Authorized" },
        { status: 403 }
      );
    }

    // ✅ Generate OTP
    const otp = generateOtp();

    await prisma.order.update({
      where: { id: orderId },
      data: {
        deliveryOtp: otp,
        otpExpiresAt: new Date(Date.now() + 5 * 60 * 1000),
        otpVerified: false,
        otpAttempts: 0,
      },
    });

    console.log("🔐 OTP:", otp);

    return NextResponse.json(
      { message: "Delivery OTP generated successfully" },
      { status: 200 }
    );

  } catch (error) {
    console.error("❌ Generate OTP error:", error);

    return NextResponse.json(
      { message: "Server error" },
      { status: 500 }
    );
  }
}
