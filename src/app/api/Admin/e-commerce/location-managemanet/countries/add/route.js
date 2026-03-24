import { NextResponse } from "next/server";
import prisma from "../../../../../../../lib/prisma";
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

    const { name, code } = await req.json();

    if (!name) {
      return NextResponse.json(
        { message: "Country name is required" },
        { status: 400 }
      );
    }

    // ✅ Check duplicate
    const exists = await prisma.country.findUnique({
      where: { name },
    });

    if (exists) {
      return NextResponse.json(
        { message: "Country already exists" },
        { status: 409 }
      );
    }

    // ✅ Create
    const country = await prisma.country.create({
      data: { name, code },
    });

    await logActivity(
      admin,
      "CREATE_COUNTRY",
      `Created country ${name}`
    );

    return NextResponse.json(
      { message: "Country created", data: country },
      { status: 201 }
    );

  } catch (err) {
    console.error("CREATE COUNTRY ERROR:", err);

    return NextResponse.json(
      { message: "Server error" },
      { status: 500 }
    );
  }
}
