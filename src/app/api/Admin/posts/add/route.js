import { NextResponse } from "next/server";
import prisma from "@/lib/prisma";
import CheckAuth from "../../../../../../middleware/isAuth";
import uploadFile from "../../../../../../middleware/upload";
import { logActivity } from "../../../../../utils/logActivity";

export async function POST(req) {
  try {
    const token = req.cookies.get("adminToken")?.value;
    const admin = await CheckAuth(token);
    if (!admin) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    if (!admin.permissions.includes("create_posts")) {
      return NextResponse.json({ error: "Not authorized" }, { status: 403 });
    }

    const formData = await req.formData();
    const title = formData.get("title");
    const slug = formData.get("slug");
    const description = formData.get("description");
    const design = formData.get("design") || "v1";
    const metaTitle = formData.get("metaTitle") || "";
    const metaDescription = formData.get("metaDescription") || "";
    const metaKeywords = formData.get("metaKeywords")
      ? formData.get("metaKeywords").split(",").map(k => k.trim())
      : [];
    const categoryId = Number(formData.get("category"));
    const authorId = formData.get("author")
      ? Number(formData.get("author"))
      : null;
    const status = formData.get("status") || "draft";
    const tags = formData.get("tags")
      ? JSON.parse(formData.get("tags"))
      : [];

    let imageUrl = "";
    const imageFile = formData.get("featuredImage");
    if (imageFile && imageFile.size > 0) {
      const uploaded = await uploadFile(imageFile);
      imageUrl = uploaded.url;
    }

    if (!title || !slug || !categoryId) {
      return NextResponse.json(
        { message: "Title, slug, category required" },
        { status: 400 }
      );
    }

    const existing = await prisma.blogPost.findUnique({
      where: { slug }
    });

    if (existing) {
      return NextResponse.json(
        { message: "Post with this slug already exists" },
        { status: 409 }
      );
    }

    const created = await prisma.blogPost.create({
      data: {
        title,
        slug,
        description,
        design,
        metaTitle,
        metaDescription,
        metaKeywords,
        categoryId,
        featuredImage: imageUrl,
        tags,
        authorId,
        status,
        publishedAt: status === "published" ? new Date() : null
      }
    });

    await logActivity(admin, "ADD_POST", `Added post: ${title}`);
    return NextResponse.json(
      {
        message: "Blog post created successfully",
        data: created
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Blog POST error:", error);

    return NextResponse.json(
      { message: error.message || "Something went wrong" },
      { status: 500 }
    );
  }
}
