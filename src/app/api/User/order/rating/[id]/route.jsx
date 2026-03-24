import { NextResponse } from "next/server";
import { connectDb } from "../../../../../../database";
import uploadFile from "../../../../../../../middleware/upload";
import OrderRating from "../../../../../../../models/OrderRating";
import CustomerIsAuth from "../../../../../../../middleware/customerIsAuth";
import Order from "../../../../../../../models/order";

export async function POST(req, { params }) {
  try {
    await connectDb();

    const token = req.cookies.get("token")?.value;
    const user = await CustomerIsAuth(token);

    if (!user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    const formData = await req.formData();
    const deliveryRating = formData.get("deliveryRating");
    const deliveryComment = formData.get("deliveryComment");
    const alreadyRated = await OrderRating.findOne({ orderId: id });

    if (alreadyRated) {
      return NextResponse.json(
        { message: "Order already rated" },
        { status: 409 },
      );
    }

    let productRatings = [];
    for (const [key, value] of formData.entries()) {
      if (!key.startsWith("productRatings")) continue;
      const match = key.match(/productRatings\[(\d+)\]\[(\w+)\]/);
      if (!match) continue;
      const index = match[1];
      const field = match[2];
      if (!productRatings[index]) productRatings[index] = {};
      if (field === "image" && typeof value === "object") {
        const uploaded = await uploadFile(value);
        productRatings[index].image = uploaded?.url || "";
      } else {
        productRatings[index][field] = value;
      }
    }

    const order = await Order.findById(id);

    if (order && deliveryRating) {
      order.deliveryRating = Number(deliveryRating);
      await order.save();
    }

    const rating = await OrderRating.create({
      orderId: id,
      userId: user._id,
      deliveryRating: deliveryRating || null,
      deliveryComment,
      productRatings,
    });

    return NextResponse.json(
      { message: "Order rating submitted successfully", rating },
      { status: 201 },
    );
  } catch (error) {
    console.error("ORDER RATING ERROR:", error);
    return NextResponse.json(
      { message: "Something went wrong" },
      { status: 500 },
    );
  }
}
