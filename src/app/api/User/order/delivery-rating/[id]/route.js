import { NextResponse } from "next/server";
import { connectDb } from "../../../../../../database";
import Order from "../../../../../../../models/order";
import CustomerIsAuth from "../../../../../../../middleware/customerIsAuth";

export async function POST(req, { params }) {
  try {
    await connectDb();

    const token = req.cookies.get("token")?.value;
    const isUser = await CustomerIsAuth(token);

    if (!isUser) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await params;
    const { deliveryRating } = await req.json();

    if (
      deliveryRating === undefined ||
      typeof deliveryRating !== "number" ||
      deliveryRating < 1 ||
      deliveryRating > 5
    ) {
      return NextResponse.json(
        { message: "Delivery rating must be between 1 and 5" },
        { status: 400 }
      );
    }

    const order = await Order.findOne({
      _id: id,
      userId: isUser._id,
    });

    if (!order) {
      return NextResponse.json(
        { message: "Order not found" },
        { status: 400 }
      );
    }

    if (order.orderStatus !== "delivered") {
      return NextResponse.json(
        { message: "Order not delivered yet" },
        { status: 400 }
      );
    }

    if (order.deliveryRating) {
      return NextResponse.json(
        { message: "Delivery already rated" },
        { status: 400 }
      );
    }

    order.deliveryRating = deliveryRating;
    await order.save();

    return NextResponse.json(
      {
        message: "Delivery rating submitted successfully",
        deliveryRating: order.deliveryRating,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Delivery rating error:", error);
    return NextResponse.json(
      { message: error.message || "Something went wrong" },
      { status: 500 }
    );
  }
}
