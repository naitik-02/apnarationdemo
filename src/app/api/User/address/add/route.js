import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CustomerIsAuth from "../../../../../../middleware/customerIsAuth";

export async function POST(req) {
  try {
    const token = req.cookies.get("token")?.value;
    const isUser = await CustomerIsAuth(token);

    if (!isUser) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await req.json();

    const {
      name,
      phone,
      floor,
      flat,
      addressLine,
      landmark,
      location,
      type,
      isDefault,
    } = body;

    if (!name || !phone || !flat || !addressLine) {
      return NextResponse.json(
        { message: "Required fields missing" },
        { status: 400 }
      );
    }

    // ✅ Reset old default
    if (isDefault) {
      await prisma.address.updateMany({
        where: { userId: Number(isUser.id) },
        data: { isDefault: false },
      });
    }

    // ✅ Create address
    const address = await prisma.address.create({
      data: {
        userId: Number(isUser.id),
        name,
        phone,
        floor,
        flat,
        addressLine,
        landmark,
        type,
        isDefault: Boolean(isDefault),

        // Location mapping
        latitude: location?.coordinates
          ? Number(location.coordinates[1])
          : null,
        longitude: location?.coordinates
          ? Number(location.coordinates[0])
          : null,
      },
    });

    return NextResponse.json(
      {
        message: "Address created",
        address,
      },
      { status: 201 }
    );
  } catch (error) {
    return NextResponse.json(
      { message: error.message },
      { status: 500 }
    );
  }
}
