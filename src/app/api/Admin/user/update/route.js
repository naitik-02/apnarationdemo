import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CheckAuth from "../../../../../../middleware/isAuth";
import bcrypt from "bcryptjs";
import { logActivity } from "../../../../../utils/logActivity.js";

export async function PUT(req) {
  try {
    const token = req.cookies.get("adminToken")?.value;
    const currentUser = await CheckAuth(token);

    if (!currentUser) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    if (!currentUser.permissions?.split(",").includes("update_users")) {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }

    const body = await req.json();
    const { userId, data } = body;

    let targetUserId = userId || currentUser.id;

    if (
      currentUser.role !== "admin" &&
      Number(targetUserId) !== Number(currentUser.id)
    ) {
      return NextResponse.json({ message: "Forbidden" }, { status: 403 });
    }

    if (currentUser.role !== "admin") {
      delete data.email;
      delete data.phone;
      delete data.role;
      delete data.permissions;
    }

    if (data.password && data.password.trim() !== "") {
      data.password = await bcrypt.hash(data.password, 10);
    } else {
      delete data.password;
    }

    if(data.permissions && Array.isArray(data.permissions)){
      data.permissions = data.permissions.join(",")
    }

    const updatedUser = await prisma.user.update({
      where: { id: Number(targetUserId) },
      data,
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

    await logActivity(
      currentUser,
      "UPDATE_USER",
      `update user: ${targetUserId}`
    );

    return NextResponse.json(
      { message: "User updated successfully", user: updatedUser },
      { status: 200 }
    );
  } catch (error) {
    console.error("User Update Error:", error);
    return NextResponse.json(
      { message: "Server error" },
      { status: 500 }
    );
  }
}
