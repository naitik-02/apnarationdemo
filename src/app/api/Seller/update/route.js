import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CheckAuth from "../../../../../middleware/isAuth";
import { logActivity } from "../../../../utils/logActivity";

export async function PUT(req, { params }) {
  try {
    const token = req.cookies.get("adminToken")?.value;
    const admin = await CheckAuth(token);

    if (!admin) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await req.json();

    const { name, email, phone, storeAddress, storeName, kyc, location } = body;

    const data = {
      name,
      email,
      phone,
      storeAddress,
      storeName,
      slug,
    };

    if (kyc) {
      if (kyc.panCard_No) data.panCard_No = kyc.panCard_No;
      if (kyc.aadhaarCard_No) data.aadhaarCard_No = kyc.aadhaarCard_No;
      if (kyc.panCard_Image) data.panCard_Image = kyc.panCard_Image;
      if (kyc.aadhaarCard_Image) data.aadhaarCard_Image = kyc.aadhaarCard_Image;
      if (kyc.status) data.kycStatus = kyc.status;
    }

    if (storeName) {
      data.slug = storeName
        .toLowerCase()
        .trim()
        .replace(/\s+/g, "-")
        .replace(/[^a-z0-9-]/g, "");
    }

    if (location?.coordinates) {
      data.longitude = Number(location.coordinates[0]);
      data.latitude = Number(location.coordinates[1]);
    }

    const updatedSeller = await prisma.seller.update({
      where: { id: Number(params.id) },
      data,
    });

    if (!updatedSeller) {
      return NextResponse.json({ error: "Seller not found" }, { status: 404 });
    }

    await logActivity(
      admin,
      "SELLER_UPDATED",
      `Seller updated: ${updatedSeller.name}`,
    );

    return NextResponse.json(
      {
        message: "Seller updated successfully",
        seller: updatedSeller,
      },
      { status: 200 },
    );
  } catch (error) {
    console.error("Update seller error:", error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
