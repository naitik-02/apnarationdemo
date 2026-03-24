import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CustomerIsAuth from "../../../../../../middleware/customerIsAuth";
import redis from "@/lib/redis";

export async function PUT(req) {
  try {

    const token = req.cookies.get("token")?.value;
    const user = await CustomerIsAuth(token);

    if (!user) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { productId, unit, action, sellerId } = await req.json();

    if (!productId || !sellerId || !unit || !["increase", "decrease"].includes(action)) {
      return NextResponse.json(
        { message: "Invalid request" },
        { status: 400 }
      );
    }

    const pid = Number(productId);
    const sid = Number(sellerId);

    const updatedCart = await prisma.$transaction(async (tx) => {

      const cart = await tx.cart.findUnique({
        where: { userId: user.id },
        include: { items: true },
      });

      if (!cart) throw new Error("Cart not found");

      // ✅ correct item match
      const item = cart.items.find(
        (i) =>
          i.productId === pid &&
          i.unit === unit &&
          i.sellerId === sid
      );

      if (!item) throw new Error("Item not found in cart");

      if (action === "increase") {

        await tx.cartItem.update({
          where: { id: item.id },
          data: {
            quantity: { increment: 1 },
          },
        });

      } else {

        if (item.quantity > 1) {

          await tx.cartItem.update({
            where: { id: item.id },
            data: {
              quantity: { decrement: 1 },
            },
          });

        } else {

          await tx.cartItem.delete({
            where: { id: item.id },
          });

        }
      }

      const items = await tx.cartItem.findMany({
        where: { cartId: cart.id },
      });

      const totalItems = items.reduce(
        (sum, i) => sum + i.quantity,
        0
      );

      const totalAmount = items.reduce(
        (sum, i) => sum + i.quantity * i.finalPrice,
        0
      );

      return await tx.cart.update({
        where: { id: cart.id },
        data: {
          totalItems,
          totalAmount,
        },
        include: { items: true },
      });

    });

    const cacheKey = `cart:${user.id}`;

    await redis.set(
      cacheKey,
      JSON.stringify(updatedCart),
      "EX",
      3600
    );

    return NextResponse.json({
      message: `Item ${action}d`,
      cart: updatedCart,
    });

  } catch (error) {

    return NextResponse.json(
      { message: error.message },
      { status: 500 }
    );

  }
}