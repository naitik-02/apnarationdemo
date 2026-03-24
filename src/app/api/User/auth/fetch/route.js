import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CustomerIsAuth from "../../../../../../middleware/customerIsAuth";
import redis from "@/lib/redis";

export async function GET(req) {
  try {
    const token = req.cookies.get("token")?.value;

    if (!token) {
      return NextResponse.json({
        user: null,
        message: "Not logged in",
      });
    }

    const user = await CustomerIsAuth(token);

    if (!user) {
      return NextResponse.json({
        user: null,
        message: "Invalid token",
      });
    }

    const cacheKey = `user:${user.id}`;

    const cachedUser = await redis.get(cacheKey);

    if (cachedUser) {
      return NextResponse.json({
        user: JSON.parse(cachedUser),
        message: "User fetched from cache",
      });
    }

    const dbUser = await prisma.customer.findUnique({
      where: { id: user.id },
      select: { id: true, phone: true },
    });

    if (!dbUser) {
      return NextResponse.json({
        user: null,
        message: "User not found",
      });
    }

    await redis.set(
      cacheKey,
      JSON.stringify(dbUser),
      "EX",
      3600
    );

    return NextResponse.json({
      user: dbUser,
      message: "User fetched from DB",
    });

  } catch (error) {
    return NextResponse.json(
      { message: error.message },
      { status: 500 }
    );
  }
}
