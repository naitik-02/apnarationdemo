import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import uploadFile from "../../../../../../middleware/upload";

export async function POST(req) {
  try {
    const formData = await req.formData();

    const partnerId = formData.get("partnerId");
    const vehicleType = formData.get("vehicleType");
    const ownership = formData.get("ownership");
    const purchaseProof = formData.get("purchaseProof");

    if (!partnerId) {
      return NextResponse.json(
        { message: "partnerId required" },
        { status: 400 }
      );
    }

    let proofUrl = "";

    if (purchaseProof && typeof purchaseProof === "object") {
      const uploaded = await uploadFile(purchaseProof);
      proofUrl = uploaded.url;
    }

    await prisma.deliveryPartner.update({
      where: { id: Number(partnerId) },
      data: {
        evVehicleType: vehicleType,
        evOwnership: ownership,
        purchaseProof: proofUrl,
        vehicleVerified: true, 
        registrationStep: 10,
      },
    });

    return NextResponse.json(
      { message: "EV details updated" },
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
