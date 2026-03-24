import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CustomerIsAuth from "../../../../../../middleware/customerIsAuth";
import redis from "@/lib/redis";

export async function POST(req) {
  try {
    const token = req.cookies.get("token")?.value;
    const user = await CustomerIsAuth(token);

    if (!user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const { productId, sellerId, unit, image, title } = await req.json();
    const pid = Number(productId);
    const sid = Number(sellerId);

    if (isNaN(pid) || isNaN(sid)) {
      return NextResponse.json(
        { message: "Invalid productId or sellerId" },
        { status: 400 }
      );
    }

    const sellerProduct = await prisma.sellerProduct.findUnique({
      where: {
        sellerId_productId: {
          sellerId: sid,
          productId: pid,
        },
      },
    });

    if (!sellerProduct) {
      return NextResponse.json(
        { message: "This seller does not sell this product" },
        { status: 404 }
      );
    }

    const unitDetails = await prisma.productUnit.findFirst({
      where: { productId: pid, unit },
    });

    if (!unitDetails) {
      return NextResponse.json(
        { message: "Unit not available" },
        { status: 400 }
      );
    }

    const { price, finalPrice } = unitDetails;

    const updatedCart = await prisma.$transaction(async (tx) => {
      let cart = await tx.cart.findUnique({
        where: { userId: user.id },
        include: { items: true },
      });

      if (!cart) {
        cart = await tx.cart.create({
          data: {
            userId: user.id,
            items: {
              create: {
                productId: pid,
                sellerId: sid,
                unit,
                price,
                finalPrice,
                quantity: 1,
                image,
                title,
              },
            },
          },
          include: { items: true },
        });
      } else {
        const existingItem = cart.items.find(
          (i) => i.productId === pid && i.unit === unit && i.sellerId === sid
        );

        if (existingItem) {
          await tx.cartItem.update({
            where: { id: existingItem.id },
            data: { quantity: { increment: 1 } },
          });
        } else {
          await tx.cartItem.create({
            data: {
              cartId: cart.id,
              productId: pid,
              sellerId: sid,
              unit,
              price,
              finalPrice,
              quantity: 1,
              image,
              title,
            },
          });
        }
      }

      const updatedItems = await tx.cartItem.findMany({
        where: { cartId: cart.id },
      });

      const totalItems = updatedItems.reduce((sum, i) => sum + i.quantity, 0);
      const totalAmount = updatedItems.reduce(
        (sum, i) => sum + i.finalPrice * i.quantity,
        0
      );

      return await tx.cart.update({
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
    });

    const cacheKey = `cart:${user.id}`;
    await redis.set(cacheKey, JSON.stringify(updatedCart), "EX", 3600);

    const sellerGroups = groupBySeller(updatedCart.items);

    return NextResponse.json({
      message: "Item added to cart",
      cart: {
        ...updatedCart,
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