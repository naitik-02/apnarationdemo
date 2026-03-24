import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CheckAuth from "../../../../../../../middleware/isAuth";

export async function PUT(req, { params }) {
  try {
    const token = req.cookies.get("adminToken")?.value;
    const admin = await CheckAuth(token);

    if (!admin) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const {id} = await params
    const requestId = Number(id);

  const request = await prisma.sellerProductRequest.findUnique({
      where: { id: requestId },
    });

    if (!request) {
      return NextResponse.json(
        { message: "Request not found" },
        { status: 404 }
      );
    }

    if (request.status === "approved") {
      return NextResponse.json(
        { message: "Request already approved" },
        { status: 400 }
      );
    }

    // ✅ Only update status
    const updated = await prisma.sellerProductRequest.update({
      where: { id: requestId },
      data: {
        status: "approved",
      },
    });

    return NextResponse.json(
      {
        message: "Request approved successfully",
        request: updated,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Approve request error:", error);

    return NextResponse.json(
      { message: error.message || "Something went wrong" },
      { status: 500 }
    );
  }
}
