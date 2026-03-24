import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CheckAuth from "../../../../../../../../middleware/isAuth";
import { logActivity } from "../../../../../../../utils/logActivity";

export async function POST(req) {
  try {
    const token = req.cookies.get("adminToken")?.value;
    const admin = await CheckAuth(token);

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    const { postOfficeId, code } = await req.json();

    if (!postOfficeId || !code) {
      return NextResponse.json(
        { message: "postOfficeId and pincode are required" },
        { status: 400 }
      );
    }

    // ✅ Same regex validation
    if (!/^[0-9]{6}$/.test(code)) {
      return NextResponse.json(
        { message: "Invalid pincode format" },
        { status: 400 }
      );
    }

    // ✅ Validate post office exists
    const postOffice = await prisma.postOffice.findUnique({
      where: { id: Number(postOfficeId) },
    });

    if (!postOffice) {
      return NextResponse.json(
        { message: "Post office not found" },
        { status: 404 }
      );
    }

    // ✅ Manual duplicate check
    const exists = await prisma.pincode.findFirst({
      where: {
        postOfficeId: Number(postOfficeId),
        code,
      },
    });

    if (exists) {
      return NextResponse.json(
        { message: "Pincode already exists for this post office" },
        { status: 409 }
      );
    }

    // ✅ Create pincode
    const pincode = await prisma.pincode.create({
      data: {
        postOfficeId: Number(postOfficeId),
        code,
      },
    });

    await logActivity(
      admin,
      "CREATE_PINCODE",
      `Created pincode ${code}`
    );

    return NextResponse.json(
      { message: "Pincode created", data: pincode },
      { status: 201 }
    );

  } catch (err) {
    console.error("CREATE PINCODE ERROR:", err);

    return NextResponse.json(
      { message: "Server error" },
      { status: 500 }
    );
  }
}
