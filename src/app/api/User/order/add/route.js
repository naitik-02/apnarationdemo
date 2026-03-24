import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CustomerIsAuth from "../../../../../../middleware/customerIsAuth";
import redis from "@/lib/redis";

function calculateDistance(lat1, lon1, lat2, lon2) {
  const toRad = (v) => (v * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) ** 2;
  return R * (2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

export async function POST(req) {
  try {
    console.log("➡️ Order API hit");

    const token = req.cookies.get("token")?.value;
    const user = await CustomerIsAuth(token);
    if (!user) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const {
      addressId,
      paymentMethod,
      // NEW: array of { sellerId, finalTotal, deliveryCharge }
      sellers,
    } = await req.json();

    // ── Validate ────────────────────────────────────────────────────────────
    if (!sellers || sellers.length === 0) {
      return NextResponse.json(
        { message: "No sellers provided" },
        { status: 400 }
      );
    }

    // ── Fetch cart ───────────────────────────────────────────────────────────
    const cart = await prisma.cart.findUnique({
      where: { userId: user.id },
      include: { items: true },
    });
    if (!cart || cart.items.length === 0) {
      return NextResponse.json({ message: "Cart empty" }, { status: 400 });
    }

    // ── Fetch address once ───────────────────────────────────────────────────
    const address = await prisma.address.findUnique({
      where: { id: Number(addressId) },
      select: { id: true, latitude: true, longitude: true },
    });
    if (!address) {
      return NextResponse.json({ message: "Address not found" }, { status: 400 });
    }

    // ── Find nearby delivery partners once (shared across all orders) ────────
    const partners = await prisma.deliveryPartner.findMany({
      where: {
        isOnline: true,
        isAvailable: true,
        latitude: { not: null },
        longitude: { not: null },
      },
      take: 5,
    });
    console.log("🚴 Nearby partners:", partners.length);

    // ── Process each seller ──────────────────────────────────────────────────
    const createdOrders = [];

    for (const { sellerId, finalTotal, deliveryCharge } of sellers) {
      console.log("🏪 Processing seller:", sellerId);

      // Items for this seller from the cart
      const sellerItems = cart.items.filter(
        (i) => i.sellerId === Number(sellerId)
      );
      if (sellerItems.length === 0) {
        console.log(`⚠️ No cart items for seller ${sellerId}, skipping`);
        continue;
      }

      const sellerTotalItems = sellerItems.reduce((sum, i) => sum + i.quantity, 0);
      const sellerTotalAmount = sellerItems.reduce(
        (sum, i) => sum + i.quantity * i.finalPrice,
        0
      );

      // Fetch seller details
      const seller = await prisma.seller.findUnique({
        where: { id: Number(sellerId) },
        select: { id: true, storeName: true, latitude: true, longitude: true },
      });
      if (!seller) {
        console.log(`⚠️ Seller ${sellerId} not found, skipping`);
        continue;
      }

      const distance = calculateDistance(
        seller.latitude,
        seller.longitude,
        address.latitude,
        address.longitude
      );

      // Create order for this seller
      const order = await prisma.order.create({
        data: {
          userId: user.id,
          sellerId: seller.id,
          addressId: address.id,
          paymentMethod,
          deliveryCharge,
          finalAmount: finalTotal,
          totalItems: sellerTotalItems,
          totalAmount: sellerTotalAmount,
          deliveryDistance: Number(distance.toFixed(2)),
          items: {
            create: sellerItems.map((i) => ({
              productId: i.productId,
              unit: i.unit,
              quantity: i.quantity,
              price: i.price,
              finalPrice: i.finalPrice,
            })),
          },
        },
      });
      console.log("✅ Order created:", order.id, "for seller:", seller.storeName);

      // Delete only this seller's cart items
      await prisma.cartItem.deleteMany({
        where: { cartId: cart.id, sellerId: Number(sellerId) },
      });

      // Notify delivery partners for this order
      if (partners.length > 0) {
        await prisma.order.update({
          where: { id: order.id },
          data: {
            notifiedPartners: {
              connect: partners.map((p) => ({ id: p.id })),
            },
          },
        });
      }

      for (const p of partners) {
        global.io?.to(`delivery_${p.id}`).emit("new-order", {
          orderId: order.id,
          shopName: seller.storeName,
          amount: order.totalAmount,
        });
      }

      createdOrders.push({
        orderId: order.id,
        sellerId: seller.id,
        storeName: seller.storeName,
        totalItems: order.totalItems,
        totalAmount: order.totalAmount,
        finalAmount: order.finalAmount,
        deliveryCharge: order.deliveryCharge,
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,
        orderStatus: order.orderStatus,
        createdAt: order.createdAt,
      });
    }

    if (createdOrders.length === 0) {
      return NextResponse.json(
        { message: "No valid orders could be created" },
        { status: 400 }
      );
    }

    // ── Recalculate cart totals after all deletions ──────────────────────────
    const remaining = await prisma.cartItem.findMany({
      where: { cartId: cart.id },
    });
    const totalItems = remaining.reduce((sum, i) => sum + i.quantity, 0);
    const totalAmount = remaining.reduce(
      (sum, i) => sum + i.quantity * i.finalPrice,
      0
    );
    await prisma.cart.update({
      where: { id: cart.id },
      data: { totalItems, totalAmount },
    });

    // Clear Redis cache once after all orders
    await redis.del(`cart:${user.id}`);
    console.log("🧹 Cart cache cleared");

    return NextResponse.json({
      message: "Orders placed",
      orders: createdOrders,
      notified: partners.length,
    });
  } catch (err) {
    console.error("❌ ORDER ERROR:", err);
    return NextResponse.json({ error: err.message }, { status: 500 });
  }
}