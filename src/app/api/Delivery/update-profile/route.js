import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import DeliveryPartnerAuth from "../../../../../middleware/deliveryPatnerAuth";

export async function PUT(req) {
  try {
    // -------- AUTH --------
    const token = req.cookies.get("deliveryToken")?.value;
    const partner = await DeliveryPartnerAuth(token);
    
    if (!partner) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }
    
    const partnerId = Number(partner.id);
    
    // -------- BODY --------
    const body = await req.json();
    const {
      vehicleType,
      // Motorcycle fields
      vehicleNumber,
      mcOwnership,
      rcPhoto,
      drivingLicense,
      // EV fields
      evVehicleType,
      evOwnership,
      purchaseProof,
      numberPlate,
    } = body;
    
    // -------- VALID TYPES --------
    const allowedTypes = [
      "none",
      "motorcycle",
      "bicycle",
      "electric_scooter",
    ];
    
    if (vehicleType && !allowedTypes.includes(vehicleType)) {
      return NextResponse.json(
        { error: "Invalid vehicle type" },
        { status: 400 }
      );
    }
    
    let data = {};
    
    // -------- SET TYPE --------
    if (vehicleType !== undefined) {
      data.vehicleType = vehicleType;
    }
    
    // ===============================
    // 🏍 MOTORCYCLE
    // ===============================
    if (vehicleType === "motorcycle") {
      // Set motorcycle data
      data.vehicleNumber = vehicleNumber || null;
      data.mcOwnership = mcOwnership || null;
      data.rcPhoto = rcPhoto || null;
      data.drivingLicense = drivingLicense || null;
      
      // Clear EV data
      data.evVehicleType = null;
      data.evOwnership = null;
      data.purchaseProof = null;
      data.numberPlate = null;
    }
    
    // ===============================
    // ⚡ ELECTRIC SCOOTER
    // ===============================
    else if (vehicleType === "electric_scooter") {
      // Set EV data
      data.evVehicleType = evVehicleType || null;
      data.evOwnership = evOwnership || null;
      data.purchaseProof = purchaseProof || null;
      data.numberPlate = numberPlate || null;
      
      // Clear motorcycle data
      data.vehicleNumber = null;
      data.mcOwnership = null;
      data.rcPhoto = null;
      data.drivingLicense = null;
    }
    
    // ===============================
    // 🚲 NONE / BICYCLE
    // ===============================
    else if (vehicleType === "none" || vehicleType === "bicycle") {
      // Clear all vehicle-specific data
      data.vehicleNumber = null;
      data.mcOwnership = null;
      data.rcPhoto = null;
      data.drivingLicense = null;
      data.evVehicleType = null;
      data.evOwnership = null;
      data.purchaseProof = null;
      data.numberPlate = null;
    }
    
    // ===============================
    // PARTIAL UPDATE (no vehicleType change)
    // ===============================
    else {
      // Update only the fields that were sent
      if (vehicleNumber !== undefined) data.vehicleNumber = vehicleNumber;
      if (mcOwnership !== undefined) data.mcOwnership = mcOwnership;
      if (rcPhoto !== undefined) data.rcPhoto = rcPhoto;
      if (drivingLicense !== undefined) data.drivingLicense = drivingLicense;
      if (evVehicleType !== undefined) data.evVehicleType = evVehicleType;
      if (evOwnership !== undefined) data.evOwnership = evOwnership;
      if (purchaseProof !== undefined) data.purchaseProof = purchaseProof;
      if (numberPlate !== undefined) data.numberPlate = numberPlate;
    }
    
    // -------- VALIDATION --------
    // If no data to update, return error
    if (Object.keys(data).length === 0) {
      return NextResponse.json(
        { error: "No data to update" },
        { status: 400 }
      );
    }
    
    // -------- UPDATE --------
    const updatedPartner = await prisma.deliveryPartner.update({
      where: { id: partnerId },
      data,
    });
    
    return NextResponse.json(
      {
        message: "Vehicle details updated successfully",
        partner: updatedPartner,
      },
      { status: 200 }
    );
    
  } catch (error) {
    console.error("Delivery profile update error:", error);
    
    // Handle Prisma-specific errors
    if (error.code === "P2025") {
      return NextResponse.json(
        { error: "Delivery partner not found" },
        { status: 404 }
      );
    }
    
    return NextResponse.json(
      { error: "Server error", details: error.message },
      { status: 500 }
    );
  }
}