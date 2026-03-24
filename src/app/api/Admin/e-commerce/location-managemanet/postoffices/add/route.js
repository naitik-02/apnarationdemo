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

    const { districtId, name } = await req.json();

    if (!districtId || !name) {
      return NextResponse.json(
        { message: "districtId and post office name are required" },
        { status: 400 }
      );
    }

    // ✅ Validate district exists
    const district = await prisma.district.findUnique({
      where: { id: Number(districtId) },
    });

    if (!district) {
      return NextResponse.json(
        { message: "District not found" },
        { status: 404 }
      );
    }

    // ✅ Manual duplicate check
    const exists = await prisma.postOffice.findFirst({
      where: {
        districtId: Number(districtId),
        name: name,
      },
    });

    if (exists) {
      return NextResponse.json(
        { message: "Post office already exists in this district" },
        { status: 409 }
      );
    }

    // ✅ Create post office
    const postOffice = await prisma.postOffice.create({
      data: {
        districtId: Number(districtId),
        name,
      },
    });

    await logActivity(
      admin,
      "CREATE_POST_OFFICE",
      `Created post office ${name}`
    );

    return NextResponse.json(
      { message: "Post office created", data: postOffice },
      { status: 201 }
    );

  } catch (err) {
    console.error("CREATE POST OFFICE ERROR:", err);

    return NextResponse.json(
      { message: "Server error" },
      { status: 500 }
    );
  }
}
