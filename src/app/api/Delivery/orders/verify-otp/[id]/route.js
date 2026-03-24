import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import DeliveryPartnerAuth from "../../../../../../../middleware/deliveryPatnerAuth";

export async function PATCH(req, { params }) {
  try {
    console.log("➡️ Verify delivery OTP");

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
    const { otp } = await req.json();

    if (!otp) {
      return NextResponse.json(
        { message: "OTP required" },
        { status: 400 }
      );
    }

    const order = await prisma.order.findUnique({
      where: { id: orderId },
      select: {
        id: true,
        deliveryPartnerId: true,
        deliveryOtp: true,
        otpExpiresAt: true,
        otpVerified: true,
        otpAttempts: true,
        sellerId: true,
      },
    });

    if (!order) {
      return NextResponse.json(
        { message: "Order not found" },
        { status: 404 }
      );
    }

    if (order.deliveryPartnerId !== partner.id) {
      return NextResponse.json(
        { message: "Not Authorized" },
        { status: 403 }
      );
    }

    if (order.otpVerified) {
      return NextResponse.json(
        { message: "Order already delivered" },
        { status: 400 }
      );
    }

    if (!order.deliveryOtp || order.otpExpiresAt < new Date()) {
      return NextResponse.json(
        { message: "OTP expired. Regenerate OTP" },
        { status: 400 }
      );
    }

    if (order.otpAttempts >= 3) {
      return NextResponse.json(
        { message: "Too many wrong attempts" },
        { status: 403 }
      );
    }

    if (order.deliveryOtp !== otp) {
      await prisma.order.update({
        where: { id: orderId },
        data: {
          otpAttempts: { increment: 1 },
        },
      });

      return NextResponse.json(
        { message: "Invalid OTP" },
        { status: 400 }
      );
    }

    await prisma.order.update({
      where: { id: orderId },
      data: {
        otpVerified: true,
        deliveredAt: new Date(),
        deliveryOtp: null,
        orderStatus: "delivered",
      },
    });

    console.log("✅ OTP verified");

    global.io?.to(`seller_${order.sellerId}`).emit(
      "otp-verified",
      { message: "OTP verified, order delivered" }
    );

    return NextResponse.json(
      { message: "OTP Verified Successfully" },
      { status: 200 }
    );

  } catch (error) {
    console.error("❌ Verify OTP error:", error);

    return NextResponse.json(
      { message: "Server error" },
      { status: 500 }
    );
  }
}
