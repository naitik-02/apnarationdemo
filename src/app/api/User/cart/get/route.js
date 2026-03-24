import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CustomerIsAuth from "../../../../../../middleware/customerIsAuth";
import redis from "@/lib/redis";

export async function GET(req) {
  try {
    const token = req.cookies.get("token")?.value;
    const user = await CustomerIsAuth(token);

    if (!user) {
      return NextResponse.json({
        message: "Guest cart",
        cart: {
          items: [],
          totalItems: 0,
          totalAmount: 0,
          sellerGroups: [],
        },
      });
    }

    // Fix #1: redis.del() hata diya — cache ab actually kaam karega
    const cacheKey = `cart:${user.id}`;
    const cachedCart = await redis.get(cacheKey);

    if (cachedCart) {
      const parsedCart = JSON.parse(cachedCart);
      const sellerGroups = groupBySeller(parsedCart.items);
      return NextResponse.json({
        message: "Cart fetched from cache",
        cart: {
          ...parsedCart,
          sellerGroups,
        },
      });
    }

    const cart = await prisma.cart.findUnique({
      where: { userId: user.id },
      include: {
        items: {
          include: {
            product: true,
            seller: {
              select: {
                id: true,
                storeName: true,
              },
            },
          },
        },
      },
    });

    if (!cart) {
      return NextResponse.json({
        message: "Cart is empty",
        cart: {
          items: [],
          totalItems: 0,
          totalAmount: 0,
          sellerGroups: [],
        },
      });
    }

    let totalItems = 0;
    let totalAmount = 0;
    for (const item of cart.items) {
      totalItems += item.quantity;
      totalAmount += item.quantity * item.finalPrice;
    }

    let finalCart = cart;
    if (totalItems !== cart.totalItems || totalAmount !== cart.totalAmount) {
      finalCart = await prisma.cart.update({
        where: { id: cart.id },
        data: { totalItems, totalAmount },
        include: {
          items: {
            include: {
              product: true,
              seller: {
                select: {
                  id: true,
                  storeName: true,
                },
              },
            },
          },
        },
      });
    }

    const sellerGroups = groupBySeller(finalCart.items);

    await redis.set(cacheKey, JSON.stringify(finalCart), "EX", 3600);

    return NextResponse.json({
      message: "Cart fetched from DB",
      cart: {
        ...finalCart,
        sellerGroups,
      },
    });
  } catch (error) {
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}

function groupBySeller(items = []) {
  const groups = {};
  for (const item of items) {
    const sellerId = item.sellerId;
    if (!groups[sellerId]) {
      groups[sellerId] = {
        sellerId,
        storeName: item.seller?.storeName || null,
        items: [],
      };
    }
    groups[sellerId].items.push(item);
  }
  return Object.values(groups);
}