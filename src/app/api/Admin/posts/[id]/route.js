import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";

export async function GET(req, { params }) {
  try {
    const id = Number(params.id);

    const post = await prisma.blogPost.findUnique({
      where: { id },
      include: {
        category: true,
        author: true,
        sections: {
          orderBy: { order: "asc" }
        }
      }
    });

    if (!post) {
      return NextResponse.json(
        { message: "Post not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(post);

  } catch (error) {
    return NextResponse.json(
      { message: error.message },
      { status: 500 }
    );
  }
}
