import { NextResponse } from "next/server";
import { connectDb } from "../../../../../database";
import Complaint from "../../../../../../models/complaint";
import Product from "../../../../../../models/product";
import CheckSellerAuth from "../../../../../../middleware/sellerIsAuth";

import customer from "../../../../../../models/customer";

export async function GET(req, { params }) {
  try {
    await connectDb();

    const token = req.cookies.get("sellerToken")?.value;
    const seller = await CheckSellerAuth(token);

    if (!seller) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;
    if (!id) {
      return NextResponse.json({ message: "Complaint ID required" }, { status: 400 });
    }

    const complaint = await Complaint.findById(id)
      .populate("userId", "name email")
      .populate("orderId", "_id totalAmount status")

    

    if (!complaint && complaint.sellerId !== seller._id) {
      return NextResponse.json({ message: "Complaint not found" }, { status: 404 });
    }

 
    return NextResponse.json(
      {
        message: "Complaint fetched successfully",
        data: complaint,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Complaint GET by ID error:", error.message);
    return NextResponse.json(
      { message: error.message || "Failed to fetch complaint" },
      { status: 500 }
    );
  }
}
