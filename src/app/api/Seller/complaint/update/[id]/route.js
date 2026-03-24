import { NextResponse } from "next/server";
import { connectDb } from "../../../../../../database";
import Complaint from "../../../../../../../models/complaint";
import CheckSellerAuth from "../../../../../../../middleware/sellerIsAuth";

export async function PUT(req, { params }) {
  try {
    await connectDb();

    const token = req.cookies.get("sellerToken")?.value;
    const seller = await CheckSellerAuth(token);

    if (!seller) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id } = params;
    const body = await req.json();
    const { status } = body;

    const allowedStatus = ["pending", "in_review", "resolved", "rejected"];
    if (!allowedStatus.includes(status)) {
      return NextResponse.json(
        { message: "Invalid status value" },
        { status: 400 }
      );
    }

    const complaint = await Complaint.findById(id);
    if (!complaint) {
      return NextResponse.json({ message: "Complaint not found" }, { status: 404 });
    }

    if (complaint.sellerId.toString() !== seller._id.toString()) {
      return NextResponse.json({ message: "Access denied" }, { status: 403 });
    }

    complaint.status = status;
    await complaint.save();

    return NextResponse.json(
      { message: `Complaint status updated to ${status}`, data: complaint },
      { status: 200 }
    );
  } catch (error) {
    console.error("Update Complaint Status Error:", error.message);
    return NextResponse.json(
      { message: error.message || "Failed to update status" },
      { status: 500 }
    );
  }
}
