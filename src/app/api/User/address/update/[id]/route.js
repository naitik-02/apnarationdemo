import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import { cookies } from "next/headers";
import CustomerIsAuth from "../../../../../../../middleware/customerIsAuth";

export async function PUT(req, { params }) {
  try {
    const { id } =  await params;
    const body = await req.json();

    const token = cookies().get("token")?.value;
    const user = await CustomerIsAuth(token);

    if (!user) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    if (body.isDefault) {
      await prisma.address.updateMany({
        where: {
          userId: Number(user.id),
          NOT: { id: Number(id) },
        },
        data: { isDefault: false },
      });
    }

    // ✅ Update address (with ownership check)
    const updated = await prisma.address.updateMany({
      where: {
        id: Number(id),
        userId: Number(user.id),
      },
      data: body,
    });

    if (updated.count === 0) {
      return NextResponse.json(
        { message: "Address not found" },
        { status: 404 }
      );
    }

    // ✅ Fetch updated record
    const address = await prisma.address.findUnique({
      where: { id: Number(id) },
    });

    return NextResponse.json({
      message: "Address updated successfully",
      address,
    });

  } catch (error) {
    return NextResponse.json(
      { message: error.message },
      { status: 500 }
    );
  }
}
