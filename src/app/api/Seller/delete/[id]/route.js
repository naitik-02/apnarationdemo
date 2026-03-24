import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CheckAuth from "../../../../../../middleware/isAuth";
import { logActivity } from "../../../../../utils/logActivity";

export async function DELETE(req, { params }) {
  try {
    const token = req.cookies.get("adminToken")?.value;
    const admin = await CheckAuth(token);

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    if (!admin.permissions?.includes("delete_sellers")) {
      return NextResponse.json(
        { error: "Not authorized" },
        { status: 403 }
      );
    }

    const deletedSeller = await prisma.seller.delete({
      where: { id: Number(params.id) },
    });

    if (!deletedSeller) {
      return NextResponse.json(
        { error: "Seller not found" },
        { status: 404 }
      );
    }

    await logActivity(
      admin,
      "SELLER_DELETED",
      `Seller deleted: ${deletedSeller.name}`
    );

    return NextResponse.json(
      { message: "Seller deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Delete seller error:", error);

    return NextResponse.json(
      { message: error.message },
      { status: 500 }
    );
  }
}
