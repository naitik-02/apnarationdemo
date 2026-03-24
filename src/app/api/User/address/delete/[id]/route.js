import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CustomerIsAuth from "../../../../../../../middleware/customerIsAuth";

export async function DELETE(req, { params }) {
  try {
    const { id } = await params;

    const token = req.cookies.get("token")?.value;
    const isUser = await CustomerIsAuth(token);

    if (!isUser) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    // ✅ Find address
    const address = await prisma.address.findUnique({
      where: { id: Number(id) },
    });

    if (!address) {
      return NextResponse.json(
        { message: "Address not found" },
        { status: 404 }
      );
    }

    // ✅ Ownership check
    if (address.userId !== Number(isUser.id)) {
      return NextResponse.json(
        { message: "Forbidden: You can't delete this address" },
        { status: 403 }
      );
    }

    // ✅ Delete
    const deletedAddress = await prisma.address.delete({
      where: { id: Number(id) },
    });

    // ✅ If default, assign another
    if (deletedAddress.isDefault) {
      const anotherAddress = await prisma.address.findFirst({
        where: { userId: Number(isUser.id) },
      });

      if (anotherAddress) {
        await prisma.address.update({
          where: { id: anotherAddress.id },
          data: { isDefault: true },
        });
      }
    }

    return NextResponse.json(
      { message: "Address deleted" },
      { status: 200 }
    );
  } catch (error) {
    return NextResponse.json(
      { message: error.message },
      { status: 500 }
    );
  }
}
