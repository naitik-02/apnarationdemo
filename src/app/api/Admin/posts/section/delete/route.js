import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CheckAuth from "../../../../../../../middleware/isAuth";

export async function DELETE(req) {
  try {
    const token = req.cookies.get("adminToken")?.value;
    const admin = await CheckAuth(token);

    if (!admin) {
      return NextResponse.json(
        { message: "Unauthorized" },
        { status: 401 }
      );
    }

    if (!admin.permissions.includes("update_posts")) {
      return NextResponse.json(
        { error: "Not authorized" },
        { status: 403 }
      );
    }

    const { postId, sectionId } = await req.json();

    if (!postId || !sectionId) {
      return NextResponse.json(
        { message: "IDs required" },
        { status: 400 }
      );
    }

    const pId = Number(postId);
    const sId = Number(sectionId);

    // ✅ Ensure section belongs to post
    const section = await prisma.blogSection.findFirst({
      where: {
        id: sId,
        blogId: pId
      }
    });

    if (!section) {
      return NextResponse.json(
        { message: "Section not found" },
        { status: 404 }
      );
    }

    // ✅ Delete section
    await prisma.blogSection.delete({
      where: { id: sId }
    });

    // ✅ Return updated post
    const updatedPost = await prisma.blogPost.findUnique({
      where: { id: pId },
      include: {
        sections: {
          orderBy: { order: "asc" }
        }
      }
    });

    return NextResponse.json(
      {
        message: "Section deleted",
        data: updatedPost
      },
      { status: 200 }
    );

  } catch (err) {
    console.error("Delete section error:", err);

    return NextResponse.json(
      { message: err.message },
      { status: 500 }
    );
  }
}
