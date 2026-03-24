import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CheckSellerAuth from "../../../../../middleware/sellerIsAuth";
import uploadFile from "../../../../../middleware/upload";

export async function PUT(req) {
  try {
    const token = req.cookies.get("sellerToken")?.value;
    const seller = await CheckSellerAuth(token);

    if (!seller) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const formData = await req.formData();
    const panCard_No = formData.get("panCard_No");
    const aadhaarCard_No = formData.get("aadhaarCard_No");
    const panImg = formData.getAll("panImg");
    const aadhaarImg = formData.getAll("aadhaarImg");

    let panCardUrl = [];
    let aadhaarCardUrl = [];

    if (panImg?.length) {
      for (const img of panImg) {
        if (img && img.size > 0) {
          const uploaded = await uploadFile(img);
          panCardUrl.push(uploaded.url);
        }
      }
    }

    if (aadhaarImg?.length) {
      for (const img of aadhaarImg) {
        if (img && img.size > 0) {
          const uploaded = await uploadFile(img);
          aadhaarCardUrl.push(uploaded.url);
        }
      }
    }

    // ✅ Build update data
    const updateData = {
      panCard_No,
      aadhaarCard_No,
      kycStatus: "pending",
    };

  if (panCardUrl.length > 0) {
  updateData.panCard_Image = panCardUrl.join(",");
}

if (aadhaarCardUrl.length > 0) {
  updateData.aadhaarCard_Image = aadhaarCardUrl.join(",");
}

    const updatedSeller = await prisma.seller.update({
      where: { id: Number(seller.id) },
      data: updateData,
    });

    if (!updatedSeller) {
      return NextResponse.json(
        { error: "Seller not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        message: "KYC documents updated successfully",
        seller: updatedSeller,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Update KYC error:", error);
    return NextResponse.json(
      { message: error.message },
      { status: 500 }
    );
  }
}
