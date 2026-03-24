import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CustomerIsAuth from "../../../../../../middleware/customerIsAuth";
import redis from "@/lib/redis";

export async function DELETE(req) {
  try {

    const token = req.cookies.get("token")?.value;
    const user = await CustomerIsAuth(token);

    if (!user) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { productId, unit, sellerId } = await req.json();

    if (!productId || !unit || !sellerId) {
      return NextResponse.json(
        { message: "productId, sellerId and unit are required" },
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

      if (!cart) {
        throw new Error("Cart not found");
      }

      const item = cart.items.find(
        (i) =>
          i.productId === pid &&
          i.unit === unit &&
          i.sellerId === sid
      );

      if (!item) {
        throw new Error("Item not found in cart");
      }

      await tx.cartItem.delete({
        where: { id: item.id },
      });

      const remainingItems = await tx.cartItem.findMany({
        where: { cartId: cart.id },
      });

      const totalItems = remainingItems.reduce(
        (sum, i) => sum + i.quantity,
        0
      );

      const totalAmount = remainingItems.reduce(
        (sum, i) => sum + i.finalPrice * i.quantity,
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

    if (updatedCart.items.length === 0) {
      await redis.del(cacheKey);
    } else {
      await redis.set(
        cacheKey,
        JSON.stringify(updatedCart),
        "EX",
        3600
      );
    }

    return NextResponse.json({
      message: "Item removed from cart",
      cart: updatedCart,
    });

  } catch (error) {

    return NextResponse.json(
      { message: error.message },
      { status: 500 }
    );

  }
}