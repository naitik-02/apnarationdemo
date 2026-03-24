import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CheckAuth from "../../../../../../../middleware/isAuth";
import { logActivity } from "@/utils/logActivity";

export async function DELETE(req, { params }) {
  try {
    const token = req.cookies.get("adminToken")?.value;
    const currentUser = await CheckAuth(token);

    const id = await params.id;

    if (!currentUser) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    if (!currentUser.permissions?.includes("delete_users")) {
      return NextResponse.json(
        { error: "Not authorized" },
        { status: 403 }
      );
    }

    // ✅ Prisma delete
    await prisma.user.delete({
      where: { id: Number(id) },
    });

    await logActivity(
      currentUser,
      "DELETE_USER",
      `user deleted: ${id}`
    );

    return NextResponse.json(
      { message: "User deleted successfully" },
      { status: 200 }
    );
  } catch (error) {
    console.error("Delete User Error:", error);
    return NextResponse.json(
      { message: "Server error" },
      { status: 500 }
    );
  }
}
