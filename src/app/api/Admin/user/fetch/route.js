import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CheckAuth from "../../../../../../middleware/isAuth";

export async function GET(req) {
  try {
    const token = req.cookies.get("adminToken")?.value;

    if (!token) {
      return NextResponse.json({
        user: null,
        message: "Not logged in",
      });
    }

    const user = await CheckAuth(token);

    if (!user) {
      return NextResponse.json({
        user: null,
        message: "Invalid token",
      });
    }

    const dbUser = await prisma.user.findUnique({
      where: { id: Number(user.id) },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        role: true,
        permissions: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    return NextResponse.json({ user: dbUser }, { status: 200 });
  } catch (error) {
    console.error("Fetch Admin User Error:", error);
    return NextResponse.json({ message: error.message }, { status: 500 });
  }
}
