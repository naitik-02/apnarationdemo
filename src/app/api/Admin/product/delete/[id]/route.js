import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CheckAuth from "../../../../../../../middleware/isAuth";
import { logActivity } from "../../../../../../utils/logActivity";

export async function DELETE(req, { params }) {
  try {
    const token = req.cookies.get("adminToken")?.value;
    const admin = await CheckAuth(token);

    if (!admin) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }
    if (!admin.permissions?.split(",").includes("delete_products")) {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }
    const {id} = await params;
    const prodId = Number(id);

    const deletedProduct = await prisma.product.delete({
      where: { id :prodId },
    });
    await logActivity(admin, "DELETE_PRODUCT", `product deleted: ${id}`);
    return NextResponse.json(
      { message: "Product deleted successfully", product: deletedProduct },
      { status: 200 }
    );
  } catch (error) {
    console.error("Product deletion error:", error);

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
