import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import uploadFile from "../../../../../../middleware/upload";

const finalResponse = (partner) => {
  return NextResponse.json(
    {
      message:
        "Registration completed successfully. Please wait for admin verification.",
      registrationComplete: true,
      status: "under_review",
      partner,
    },
    { status: 200 }
  );
};

export async function POST(req) {
  try {
    const form = await req.formData();

    const partnerId = Number(form.get("partnerId"));
    const vehicleType = form.get("vehicleType");

    if (!partnerId || !vehicleType) {
      return NextResponse.json(
        { message: "Partner ID & vehicle type required" },
        { status: 400 }
      );
    }

    let data = {
      vehicleType,
      registrationStep: 7,
      registrationComplete: true,
      status: "under_review",
      vehicleVerified: true,
    };

    
    if (vehicleType === "bicycle" || vehicleType === "none") {
      const partner = await prisma.deliveryPartner.update({
        where: { id: partnerId },
        data,
      });

      return finalResponse(partner);
    }


    if (vehicleType === "motorcycle") {
      const vehicleNumber = form.get("vehicleNumber");
      const ownership = form.get("ownership");
      const rcPhotoFile = form.get("rcPhoto");
      const dlFile = form.get("drivingLicense");

      if (!vehicleNumber || !ownership || !rcPhotoFile || !dlFile) {
        return NextResponse.json(
          { message: "All motorcycle fields required" },
          { status: 400 }
        );
      }

      const rcUpload = await uploadFile(rcPhotoFile);
      const dlUpload = await uploadFile(dlFile);

      data = {
        ...data,
        vehicleNumber,
        mcOwnership: ownership,
        rcPhoto: rcUpload.url,
        drivingLicense: dlUpload.url,
      };

      const partner = await prisma.deliveryPartner.update({
        where: { id: partnerId },
        data,
      });

      return finalResponse(partner);
    }


    if (vehicleType === "electric_scooter") {
      const ownership = form.get("ownership");
      const purchaseProofFile = form.get("purchaseProof");
      const numberPlate = form.get("numberPlate");

      if (!ownership || !purchaseProofFile) {
        return NextResponse.json(
          { message: "All EV fields required" },
          { status: 400 }
        );
      }

      const proofUpload = await uploadFile(purchaseProofFile);

      data = {
        ...data,
        evOwnership: ownership,
        purchaseProof: proofUpload.url,
        numberPlate,
      };

      const partner = await prisma.deliveryPartner.update({
        where: { id: partnerId },
        data,
      });

      return finalResponse(partner);
    }

    return NextResponse.json(
      { message: "Invalid vehicle type" },
      { status: 400 }
    );

  } catch (error) {
    console.error("Vehicle Docs Upload Error:", error);

    return NextResponse.json(
      { message: "Server error", error: error.message },
      { status: 500 }
    );
  }
}
