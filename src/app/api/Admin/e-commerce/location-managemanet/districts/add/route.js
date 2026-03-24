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

    const { stateId, name } = await req.json();

    if (!stateId || !name) {
      return NextResponse.json(
        { message: "stateId and district name are required" },
        { status: 400 }
      );
    }

    // ✅ Validate state exists
    const state = await prisma.state.findUnique({
      where: { id: Number(stateId) },
    });

    if (!state) {
      return NextResponse.json(
        { message: "State not found" },
        { status: 404 }
      );
    }

    // ✅ Manual duplicate check (same as Mongo)
    const exists = await prisma.district.findFirst({
      where: {
        stateId: Number(stateId),
        name: name,
      },
    });

    if (exists) {
      return NextResponse.json(
        { message: "District already exists in this state" },
        { status: 409 }
      );
    }

    // ✅ Create district
    const district = await prisma.district.create({
      data: {
        stateId: Number(stateId),
        name,
      },
    });

    await logActivity(
      admin,
      "CREATE_DISTRICT",
      `Created district ${name}`
    );

    return NextResponse.json(
      { message: "District created", data: district },
      { status: 201 }
    );

  } catch (err) {
    console.error("CREATE DISTRICT ERROR:", err);

    return NextResponse.json(
      { message: "Server error" },
      { status: 500 }
    );
  }
}
