import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import uploadFile from "../../../../../../../middleware/upload";
import CustomerIsAuth from "../../../../../../../middleware/customerIsAuth";

export async function POST(req) {
  try {
    const token = req.cookies.get("token")?.value;
    const user = await CustomerIsAuth(token);

    if (!user) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const formdata = await req.formData();

    const orderId = formdata.get("orderId");
    const sellerId = formdata.get("sellerId");
    const message = formdata.get("message");
    const image = formdata.get("image");

    if (!orderId || !message) {
      return NextResponse.json(
        { message: "Order ID and Message are required" },
        { status: 400 }
      );
    }

    let imageUrl = "";

    if (image && typeof image === "object") {
      const uploadedImage = await uploadFile(image);
      imageUrl = uploadedImage?.url || "";
    }

    // ✅ Create complaint
    const newComplaint = await prisma.complaint.create({
      data: {
        userId: Number(user.id),
        orderId: Number(orderId),
        sellerId: sellerId ? Number(sellerId) : null,
        message,
        image: imageUrl,
      },
    });

    return NextResponse.json(
      {
        message: "Complaint submitted successfully",
        data: newComplaint,
      },
      { status: 201 }
    );

  } catch (error) {
    console.error("Complaint POST error:", error.message);

    return NextResponse.json(
      {
        message:
          error.message ||
          "Something went wrong while submitting complaint",
      },
      { status: 500 }
    );
  }
}
