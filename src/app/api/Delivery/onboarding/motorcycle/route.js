import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import uploadFile from "../../../../../../middleware/upload";

export async function POST(req) {
  try {
    const formData = await req.formData();

    const partnerId = formData.get("partnerId");
    const vehicleNumber = formData.get("vehicleNumber");
    const ownership = formData.get("ownership");

    const rcPhoto = formData.get("rcPhoto");
    const drivingLicense = formData.get("drivingLicense");

    if (!partnerId) {
      return NextResponse.json(
        { message: "partnerId required" },
        { status: 400 }
      );
    }

    // -------- UPLOAD FILES --------
    let rcUrl = "";
    let dlUrl = "";

    if (rcPhoto && typeof rcPhoto === "object") {
      const uploaded = await uploadFile(rcPhoto);
      rcUrl = uploaded.url;
    }

    if (drivingLicense && typeof drivingLicense === "object") {
      const uploaded = await uploadFile(drivingLicense);
      dlUrl = uploaded.url;
    }

    // -------- UPDATE --------
    await prisma.deliveryPartner.update({
      where: { id: Number(partnerId) },
      data: {
        vehicleNumber,
        mcOwnership: ownership, // enum match
        rcPhoto: rcUrl,
        drivingLicense: dlUrl,
        vehicleVerified: true,
        registrationStep: 7,
      },
    });

    return NextResponse.json(
      { message: "Vehicle details saved" },
      { status: 200 }
    );
  } catch (err) {
    console.error(err);

    return NextResponse.json(
      { message: "Server error", error: err.message },
      { status: 500 }
    );
  }
}
