import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import uploadFile from "../../../../../../middleware/upload";

export async function POST(req) {
  try {
    const formData = await req.formData();

    const partnerId = formData.get("partnerId");
    const panNumber = formData.get("panNumber")?.trim();
    const panName = formData.get("panName")?.trim();
    const panDob = formData.get("panDob");
    const fatherName = formData.get("fatherName")?.trim();
    const gender = formData.get("gender")?.trim();
    const panPhoto = formData.get("panPhoto");

    if (!partnerId || !panNumber) {
      return NextResponse.json(
        { message: "partnerId & panNumber required" },
        { status: 400 }
      );
    }

  

    let panPhotoUrl = "";

    if (panPhoto && typeof panPhoto === "object") {
      const uploaded = await uploadFile(panPhoto);
      panPhotoUrl = uploaded.url;
    }

    await prisma.deliveryPartner.update({
      where: { id: Number(partnerId) },
      data: {
        panNumber,
        panName,
        panDob: panDob ? new Date(panDob) : null,
        fatherName,
        gender, 
        panPhoto: panPhotoUrl,
        panVerified: true,
        registrationStep: 6,
      },
    });

    return NextResponse.json(
      { message: "PAN uploaded successfully" },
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
