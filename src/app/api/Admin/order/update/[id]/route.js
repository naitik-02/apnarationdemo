import { connectDb } from "../../../../../../database";
import CheckAuth from "../../../../../../../middleware/isAuth";
import { NextResponse } from "next/server";
import Order from "../../../../../../../models/order";
import { logActivity } from "../../../../../../utils/logActivity";

export async function PUT(req, { params }) {
  await connectDb();

  const token = req.cookies.get("adminToken")?.value;
  const admin = await CheckAuth(token);

  if (!admin) {
    return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
  }

  if (!admin.permissions.includes("update_orders")) {
    return NextResponse.json({ error: "Not authorized" }, { status: 403 });
  }

  const { orderStatus } = await req.json();
  const validStatuses = [
    "placed",
    "packed",
    "shipped",
    "delivered",
    "cancelled",
  ];

  if (!validStatuses.includes(orderStatus))
    return NextResponse.json(
      { message: "Invalid order status" },
      { status: 400 }
    );

  const order = await Order.findById(params.id);
  if (!order)
    return NextResponse.json({ message: "Order not found" }, { status: 404 });

  order.orderStatus = orderStatus;
  if (orderStatus === "delivered") order.deliveredAt = new Date();
  await order.save();

  await logActivity(
    admin,
    "UPDATED_ORDER_STATUS",
    `updated order status ${params.id}`
  );

  return NextResponse.json({ message: "Status updated", order });
}
