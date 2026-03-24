import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { cookies } from "next/headers";
import CustomerIsAuth from "../../../../../../middleware/customerIsAuth";
import redis from "@/lib/redis";

export async function POST(req) {
  try {
       const token = req.cookies.get("token")?.value;
    const user = await CustomerIsAuth(token);

    if (!user) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { orderId } = await req.json();

    if (!orderId) {
      return NextResponse.json(
        { message: "Order ID required" },
        { status: 400 }
      );
    }

    const id = Number(orderId);

    const oldOrder = await prisma.order.findFirst({
      where: {
        id,
        userId: user.id
      },
      include: {
        items: {
          include: {
            product: true
          }
        }
      }
    });

    if (!oldOrder) {
      return NextResponse.json(
        { message: "Order not found" },
        { status: 404 }
      );
    }

    // ✅ Find or create cart
    let cart = await prisma.cart.findUnique({
      where: { userId: user.id },
      include: { items: true }
    });

    if (!cart) {
      cart = await prisma.cart.create({
        data: {
          userId: user.id,
          totalItems: 0,
          totalAmount: 0
        },
        include: { items: true }
      });
    }

    // ✅ Process items
    for (const oldItem of oldOrder.items) {
      const product = oldItem.product;
      if (!product) continue;

      const unitDetails = product.units?.find(
        u => u.unit === oldItem.unit
      );

      if (!unitDetails) continue;

      const price = unitDetails.price;
      const finalPrice = unitDetails.finalPrice;

      const existing = await prisma.cartItem.findFirst({
        where: {
          cartId: cart.id,
          productId: product.id,
          unit: oldItem.unit
        }
      });

      if (existing) {
        await prisma.cartItem.update({
          where: { id: existing.id },
          data: {
            quantity: existing.quantity + oldItem.quantity
          }
        });

      } else {
        await prisma.cartItem.create({
          data: {
            cartId: cart.id,
            productId: product.id,
            unit: oldItem.unit,
            price,
            finalPrice,
            quantity: oldItem.quantity,
            title: product.title,
            image: product.images?.[0] || null
          }
        });
      }
    }

    // ✅ Recalculate totals
    const items = await prisma.cartItem.findMany({
      where: { cartId: cart.id }
    });

    const totalItems = items.reduce(
      (sum, i) => sum + i.quantity,
      0
    );

    const totalAmount = items.reduce(
      (sum, i) => sum + i.finalPrice * i.quantity,
      0
    );

    const updatedCart = await prisma.cart.update({
      where: { id: cart.id },
      data: { totalItems, totalAmount },
      include: { items: true }
    });

    // ✅ Redis cache
    try {
      const cacheKey = `cart:${user.id}`;
      await redis.del(cacheKey);
      await redis.set(
        cacheKey,
        JSON.stringify(updatedCart),
        "EX",
        3600
      );
    } catch (err) {
      console.warn("Redis cache failed:", err.message);
    }

    return NextResponse.json({
      message: "Reorder added to cart",
      cart: updatedCart
    });

  } catch (error) {
    return NextResponse.json(
      { message: error.message },
      { status: 500 }
    );
  }
}
