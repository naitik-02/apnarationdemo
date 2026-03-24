import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CheckAuth from "../../../../../../../middleware/isAuth";
import { logActivity } from "../../../../../../utils/logActivity";

export async function PATCH(req, { params }) {
  try {
    const token = req.cookies.get("adminToken")?.value;
    const admin = await CheckAuth(token);

    if (!admin) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    if (!admin.permissions?.split(",").includes("update_products")) {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }
   const {id} = await params;
    const prodId = Number(id);
        const { status } = await req.json();
    if (!["active", "deactive"].includes(status)) {
      return NextResponse.json(
        { message: "Invalid status value" },
        { status: 400 }
      );
    }
    const updatedProduct = await prisma.product.update({
      where: { id:prodId },
      data: { status },
    });
    await logActivity(
      admin,
      "UPDATE_PRODUCT_STATUS",
      `product ${id} status changed to ${status}`
    );

    return NextResponse.json(
      {
        message: `Product status updated to ${status}`,
        product: updatedProduct,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Product status update error:", error);
    if (error.code === "P2025") {
      return NextResponse.json(
        { message: "Product not found" },
        { status: 404 }
      );
    }
    return NextResponse.json(
      { message: error.message },
      { status: 500 }
    );
  }
}
