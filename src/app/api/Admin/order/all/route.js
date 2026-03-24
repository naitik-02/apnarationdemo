import { connectDb } from "../../../../../database";
import CheckAuth from "../../../../../../middleware/isAuth";
import { NextResponse } from "next/server";
import Order from "../../../../../../models/order";

export async function GET(req) {
  try {
    await connectDb();

    const token = req.cookies.get("adminToken")?.value;
    const admin = await CheckAuth(token);

    if (!admin) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    if (!admin.permissions.includes("view_orders")) {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }

    const orders = await Order.find()
      .populate("userId", "name email")
      .populate("items.productId")
      .populate("address")
      .sort({ createdAt: -1 });

    return NextResponse.json({ orders });
  } catch (error) {
    return NextResponse.json({
      message: error.message,
    });
  }
}
