import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CheckAuth from "../../../../../../middleware/isAuth";

export async function GET(req, { params }) {
  try {
    const token = req.cookies.get("adminToken")?.value;
    const user = await CheckAuth(token);

    if (!user) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { id } = await params;

    const singleUser = await prisma.user.findUnique({
      where: { id: Number(id) },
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

    if (!singleUser) {
      return NextResponse.json(
        { message: "User not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { user: singleUser },
      { status: 200 }
    );
  } catch (error) {
    console.error("Fetch Single User Error:", error);
    return NextResponse.json(
      { message: error.message },
      { status: 500 }
    );
  }
}
