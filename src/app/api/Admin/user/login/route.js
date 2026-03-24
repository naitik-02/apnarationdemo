import prisma from "@/lib/prisma";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import { NextResponse } from "next/server";
import { logActivity } from "../../../../../utils/logActivity";

export async function POST(req) {
  try {
    const { email, password } = await req.json();

    if (!email || !password) {
      return NextResponse.json(
        { error: "Email, password, and role are required" },
        { status: 400 }
      );
    }

    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return NextResponse.json(
        { error: "User not found" },
        { status: 404 }
      );
    }

 

    // const isMatch = await bcrypt.compare(password, user.password || "");
    // if (!isMatch) {
    //   return NextResponse.json(
    //     { error: "Invalid credentials" },
    //     { status: 401 }
    //   );
    // }

    const adminToken = jwt.sign(
      { userId: user.id, role: user.role },
      process.env.JWT_SEC,
      { expiresIn: "7d" }
    );

    await logActivity(email, "LOGGED_IN_USER", `user logged-in: ${email}`);

    const { password: _, ...safeUser } = user;

    const response = NextResponse.json(
      {
        message: "Login successful",
        user: safeUser,
      },
      { status: 200 }
    );

    response.cookies.set("adminToken", adminToken, {
      httpOnly: true,
      secure: true,
      path: "/",
      maxAge: 60 * 60 * 24 * 7,
    });

    return response;
  } catch (error) {
    console.error("Admin Login Error:", error);
    return NextResponse.json(
      { error: "Server error" },
      { status: 500 }
    );
  }
}
