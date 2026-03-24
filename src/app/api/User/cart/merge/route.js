import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CustomerIsAuth from "../../../../../../middleware/customerIsAuth";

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

    const { cart: guestCartItems } = await req.json();

    if (!guestCartItems || !Array.isArray(guestCartItems)) {
      return NextResponse.json(
        { message: "Invalid cart data" },
        { status: 400 }
      );
    }

    const dbCart = await prisma.$transaction(async (tx) => {

      let dbCart = await tx.cart.findUnique({
        where: { userId: user.id },
        include: { items: true },
      });

      // =========================
      // CASE 1: No DB Cart
      // =========================
      if (!dbCart) {

        const processedItems = [];

        for (const guestItem of guestCartItems) {

          const product = await tx.product.findUnique({
            where: { id: Number(guestItem.productId) },
            select: { images: true },
          });

          processedItems.push({
            productId: Number(guestItem.productId),
            sellerId: Number(guestItem.sellerId),
            unit: guestItem.unit,
            price: guestItem.price,
            finalPrice: guestItem.finalPrice,
            quantity: guestItem.quantity,
            image: guestItem.image || product?.images?.[0] || null,
            title: guestItem.title,
          });
        }

        const totalItems = processedItems.reduce(
          (sum, i) => sum + i.quantity,
          0
        );

        const totalAmount = processedItems.reduce(
          (sum, i) => sum + i.finalPrice * i.quantity,
          0
        );

        return await tx.cart.create({
          data: {
            userId: user.id,
            totalItems,
            totalAmount,
            items: {
              create: processedItems,
            },
          },
          include: { items: true },
        });
      }

      // =========================
      // CASE 2: Cart Exists
      // =========================
      for (const guestItem of guestCartItems) {

        const pid = Number(guestItem.productId);
        const sid = Number(guestItem.sellerId);

        const existing = dbCart.items.find(
          (i) =>
            i.productId === pid &&
            i.unit === guestItem.unit &&
            i.sellerId === sid
        );

        if (existing) {

          await tx.cartItem.update({
            where: { id: existing.id },
            data: {
              quantity: {
                increment: guestItem.quantity,
              },
            },
          });

        } else {

          const product = await tx.product.findUnique({
            where: { id: pid },
            select: { images: true },
          });

          await tx.cartItem.create({
            data: {
              cartId: dbCart.id,
              productId: pid,
              sellerId: sid,
              unit: guestItem.unit,
              price: guestItem.price,
              finalPrice: guestItem.finalPrice,
              quantity: guestItem.quantity,
              image: guestItem.image || product?.images?.[0] || null,
              title: guestItem.title,
            },
          });
        }
      }

      const allItems = await tx.cartItem.findMany({
        where: { cartId: dbCart.id },
      });

      const totalItems = allItems.reduce(
        (sum, i) => sum + i.quantity,
        0
      );

      const totalAmount = allItems.reduce(
        (sum, i) => sum + i.finalPrice * i.quantity,
        0
      );

      return await tx.cart.update({
        where: { id: dbCart.id },
        data: {
          totalItems,
          totalAmount,
        },
        include: { items: true },
      });

    });

    return NextResponse.json({
      message: "Cart merged successfully",
      cart: dbCart,
    });

  } catch (error) {

    console.error("Cart merge error:", error);

    return NextResponse.json(
      {
        message: "Failed to merge cart",
        error: error.message,
      },
      { status: 500 }
    );
  }
}