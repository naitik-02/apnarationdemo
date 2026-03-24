import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CustomerIsAuth from "../../../../../../../middleware/customerIsAuth";

export async function PUT(req, { params }) {
  try {
    const token = req.cookies.get("token")?.value;
    const isUser = await CustomerIsAuth(token);

    if (!isUser) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const {id} = await params ;
    const addressId = Number(id);

    await prisma.address.updateMany({
      where: { userId: Number(isUser.id) },
      data: { isDefault: false },
    });

    const updated = await prisma.address.updateMany({
      where: {
        id: addressId,
        userId: Number(isUser.id),
      },
      data: { isDefault: true },
    });

    if (updated.count === 0) {
      return NextResponse.json(
        { message: "Address not found" },
        { status: 404 }
      );
    }

    const updatedAddress = await prisma.address.findUnique({
      where: { id: addressId },
    });

    return NextResponse.json(
      {
        message: "Default address updated",
        address: updatedAddress,
      },
      { status: 200 }
    );

  } catch (error) {
    return NextResponse.json(
      { message: error.message },
      { status: 500 }
    );
  }
}
