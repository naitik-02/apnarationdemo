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

    const { countryId, name } = await req.json();

    if (!countryId || !name) {
      return NextResponse.json(
        { message: "countryId and state name are required" },
        { status: 400 }
      );
    }

    // ✅ Check country exists
    const country = await prisma.country.findUnique({
      where: { id: Number(countryId) },
    });

    if (!country) {
      return NextResponse.json(
        { message: "Country not found" },
        { status: 404 }
      );
    }

    // ✅ Manual duplicate check (same as Mongo)
    const exists = await prisma.state.findFirst({
      where: {
        countryId: Number(countryId),
        name: name,
      },
    });

    if (exists) {
      return NextResponse.json(
        { message: "State already exists in this country" },
        { status: 409 }
      );
    }

    // ✅ Create state
    const state = await prisma.state.create({
      data: {
        countryId: Number(countryId),
        name,
      },
    });

    await logActivity(
      admin,
      "CREATE_STATE",
      `Created state ${name}`
    );

    return NextResponse.json(
      { message: "State created", data: state },
      { status: 201 }
    );

  } catch (err) {
    console.error("CREATE STATE ERROR:", err);

    return NextResponse.json(
      { message: "Server error" },
      { status: 500 }
    );
  }
}
