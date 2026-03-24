import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET() {
  try {
    const posts = await prisma.blogPost.findMany({
      include: {
        category: true,
        author: true,
        sections: {
          orderBy: { order: "asc" }
        }
      },
      orderBy: {
        createdAt: "desc"
      }
    });

    return NextResponse.json(posts);

  } catch (error) {
    return NextResponse.json(
      { message: error.message },
      { status: 500 }
    );
  }
}
