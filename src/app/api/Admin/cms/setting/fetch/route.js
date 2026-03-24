import { NextResponse } from "next/server";
import  prisma  from "../../../../../../lib/prisma.js"; 

export async function GET() {
  try {
    const data = await prisma.setting.findFirst({
      include: {
        distance_slabs: true, 
      },
    });

    console.log(data)

    return NextResponse.json({ data });
    

  } catch (err) {
    console.error("Setting GET error:", err);

    return NextResponse.json(
      { message: "Server error" },
      { status: 500 }
    );
  }
}
